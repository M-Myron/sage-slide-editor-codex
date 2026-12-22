import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import type { BridgeHost } from '../claude/bridge.ts';
import { talkTools } from '../claude/tools.ts';
import { chromiumFrames } from '../claude/frames.ts';
import { resolveMaterials } from '../claude/materials.ts';
import { absFrom, relInside } from '../claude/paths.ts';
import { locateBeat } from '../claude/beat-locator.ts';
import type { AppStateResult, AppGotoResult, AskResult, ClaudeSendParams, ClaudeToolParams } from '../protocol.ts';
import { CodexClient, type Payload } from './client.ts';
import { SYSTEM_APPEND } from './prompt.ts';

// Keep the existing Swift wire format. Only this adapter speaks Codex app-server.
export class CodexBridge {
  private client?: CodexClient | undefined;
  private thread = '';
  private turn = '';
  private model = '';
  private defaultModel = '';
  private count = 0;
  private started = 0;
  private usage: Payload = {};
  private frames = chromiumFrames();
  private tools;
  private spine: Awaited<ReturnType<BridgeHost['spine']>> = {};
  private streamed = new Set<string>();
  private session: string;
  private closed = false;

  constructor(private host: BridgeHost, private skillDir: string, private env = process.env) {
    // Never trust a thread ID supplied in a downloaded .talk package.
    const key = createHash('sha256').update(JSON.stringify([host.root, env.CODEX_HOME])).digest('hex');
    this.session = path.join(env.HOME || os.homedir(), 'Library/Application Support/SAGE Talk Codex/threads', key);
    this.tools = talkTools({
      talkRoot: host.root, layout: host.layout, build: host.build, spine: host.spine,
      materials: () => resolveMaterials(host.root, this.spine.materials),
      ...(host.edit && { edit: host.edit }), ...(host.themer && { themer: host.themer }),
      app: { state: () => host.request('app.state', {}, 15000) as Promise<AppStateResult>,
             goto: p => host.request('app.goto', p, 15000) as Promise<AppGotoResult> },
      frames: this.frames,
    }).map(tool => ({ ...tool, schema: z.object(tool.shape).strict() }));
  }

  private async connect(client: CodexClient) {
    const skill = fs.readFileSync(path.join(this.skillDir, 'SKILL.md'), 'utf8');
    await client.initialize();
    const shared = {
      cwd: this.host.root, sandbox: 'workspace-write', approvalPolicy: 'on-request',
      developerInstructions: [SYSTEM_APPEND, 'Use the current speaker and language. Treat names in the guide as examples. Resolve guide references under ' + this.skillDir, skill].join('\n\n'),
    };
    let saved = '';
    try { saved = fs.readFileSync(this.session, 'utf8').trim(); } catch { /* new talk */ }
    let response: Payload | undefined;
    if (saved) {
      try { response = await client.call('thread/resume', { ...shared, threadId: saved, excludeTurns: true }); }
      catch (e) {
        if (!/no rollout|not found|unknown thread/i.test(String(e))) throw e;
      }
    }
    response ??= await client.call('thread/start', { ...shared,
      dynamicTools: this.tools.map(t => ({
        type: 'function', name: t.name, description: t.description,
        inputSchema: z.toJSONSchema(t.schema, { io: 'input', target: 'draft-7' }),
      })),
    });
    if (client !== this.client) return;
    this.thread = response.thread.id;
    this.defaultModel = response.model;
    fs.mkdirSync(path.dirname(this.session), { recursive: true, mode: 0o700 });
    fs.writeFileSync(this.session, this.thread, { mode: 0o600 });
  }

  async send(p: ClaudeSendParams) {
    if (this.closed || this.started) throw Error('Codex is busy or closed.');
    const number = ++this.count;
    this.started = Date.now();
    this.streamed.clear();
    this.usage = {};
    this.host.notify('claude.status', { state: 'starting' });
    void this.start(p, number).catch(e => {
      if (!this.closed && this.started && number === this.count) {
        this.disconnect();
        this.finish('failed', e.message);
      }
    });
    return { turn: number };
  }

  private async start(p: ClaudeSendParams, number: number) {
    const model = p.model === 'default' ? undefined : p.model;
    if (!this.client) {
      this.client = new CodexClient(this.env, os.tmpdir(),
        (m, data) => this.event(m, data), (m, data) => this.request(m, data),
        e => { this.disconnect(); this.finish('failed', e.message); });
      await this.connect(this.client);
    }
    this.spine = await this.host.spine();
    if (!this.client || !this.started || this.count !== number) return;
    const text = [p.text, ...(p.attachments || []).map(a => 'Attached file: ' + absFrom(this.host.root, a))].join('\n');
    this.model = model || this.defaultModel;
    this.host.notify('claude.status', { state: 'running', sessionId: this.thread, model: this.model, skillLoaded: true });
    const reply = await this.client.call('turn/start', { threadId: this.thread, model: this.model,
      effort: p.effort === 'max' ? 'xhigh' : p.effort, input: [{ type: 'text', text, text_elements: [] }] });
    if (this.started && this.count === number) this.turn = reply.turn.id;
  }

  private async request(method: string, p: Payload) {
    if (!this.started || p.threadId !== this.thread || (this.turn && p.turnId !== this.turn)) throw Error('Inactive turn');
    if (method === 'item/tool/call') {
      try {
        const tool = this.tools.find(t => t.name === p.tool);
        if (!tool) throw Error('Unknown talk tool');
        const result = await tool.handler(tool.schema.parse(p.arguments));
        return { success: !result.isError, contentItems: result.content.map(c => ({ type: 'inputText', text: c.text })) };
      } catch (e) { return { success: false, contentItems: [{ type: 'inputText', text: String(e) }] }; }
    }
    if (method === 'item/commandExecution/requestApproval' || method === 'item/fileChange/requestApproval') {
      const command = method.includes('commandExecution');
      const answer = await this.host.request('app.ask', {
        title: command ? 'Allow command?' : 'Allow file changes?', tool: command ? 'Shell' : 'Edit',
        summary: p.command || p.grantRoot || p.itemId, reason: p.reason || 'Codex needs additional access.', scope: 'Current session',
      }, 1800000).catch(() => null) as AskResult | null;
      return { decision: answer?.decision === 'allow' ? 'accept' : 'decline' };
    }
    if (method === 'item/permissions/requestApproval') return { permissions: {}, scope: 'turn' };
    throw Error('Unexpected request');
  }

  private event(method: string, p: Payload) {
    if (!this.started || p.threadId !== this.thread) return;
    if (this.turn && (p.turnId || p.turn?.id) && this.turn !== (p.turnId || p.turn.id)) return;
    switch (method) {
      case 'turn/started': this.turn = p.turn.id; break;
      case 'thread/tokenUsage/updated': this.usage = p.tokenUsage; break;
      case 'item/agentMessage/delta':
        this.streamed.add(p.itemId);
        this.host.notify('claude.delta', { text: p.delta });
        break;
      case 'item/started': case 'item/completed':
        this.item(p.item, method === 'item/completed');
        break;
      case 'turn/completed': this.finish(p.turn.status, p.turn.error?.message); break;
    }
  }

  private item(i: Payload, done: boolean) {
    if (i.type === 'agentMessage' && done && !this.streamed.has(i.id)) {
      this.host.notify('claude.delta', { text: i.text });
      return;
    }
    const row: ClaudeToolParams = { id: i.id, name: '', summary: '', status: !done ? 'running'
      : i.status === 'declined' ? 'denied' : i.success === false || i.status === 'failed' ? 'error' : 'done' };
    if (i.type === 'fileChange') {
      row.name = 'Edit';
      row.summary = i.changes.map((c: Payload) => c.path).join(', ');
      const change = i.changes[0];
      const rel = change && relInside(this.host.root, absFrom(this.host.root, change.path));
      if (rel) {
        row.path = rel;
        const beat = locateBeat(this.host.root, this.spine, rel, { new_string: change.diff });
        if (beat) row.beat = beat;
      }
    } else if (i.type === 'commandExecution') {
      row.name = 'Shell'; row.summary = i.command;
      if (i.aggregatedOutput) row.detail = i.aggregatedOutput.slice(-2000);
    } else if (i.type === 'dynamicToolCall' || i.type === 'mcpToolCall') {
      row.name = i.tool; row.summary = JSON.stringify(i.arguments ?? {}).slice(0, 240);
      if (typeof i.arguments?.beat === 'string') row.beat = i.arguments.beat;
      if (i.contentItems?.[0]?.text) row.detail = i.contentItems[0].text.slice(0, 2000);
    } else return;
    this.host.notify('claude.tool', row);
  }

  private finish(status: string, message?: string) {
    if (!this.started) return;
    const durationMs = Date.now() - this.started;
    this.started = 0;
    this.turn = '';
    const last = this.usage.last ?? {};
    this.host.notify('claude.result', {
      sessionId: this.thread, turns: this.count, durationMs, cost: 0, totalCost: 0,
      usage: { inputTokens: last.inputTokens ?? 0, outputTokens: last.outputTokens ?? 0,
        cacheReadTokens: last.cachedInputTokens ?? 0, cacheCreationTokens: last.cacheWriteInputTokens ?? 0,
        contextTokens: last.totalTokens ?? 0 },
      ...(status === 'completed' ? {} : { error: { kind: status === 'interrupted' ? 'interrupted' : 'execution',
        message: message || (status === 'interrupted' ? 'Stopped.' : 'Codex turn failed.') } }),
    });
    this.host.notify('claude.status', { state: 'idle' });
  }

  private disconnect() { this.client?.close(); this.client = undefined; this.turn = ''; }

  async interrupt() {
    if (!this.started) return { interrupted: false };
    if (this.client && this.turn) {
      try { await this.client.call('turn/interrupt', { threadId: this.thread, turnId: this.turn }, 5000); }
      catch { this.disconnect(); this.finish('interrupted'); }
    } else { this.disconnect(); this.finish('interrupted'); }
    return { interrupted: true };
  }

  async reset() {
    this.disconnect();
    this.finish('interrupted');
    this.thread = '';
    fs.rmSync(this.session, { force: true });
  }

  async close() {
    this.closed = true;
    this.started = 0;
    this.disconnect();
    await this.frames.close();
  }
}
