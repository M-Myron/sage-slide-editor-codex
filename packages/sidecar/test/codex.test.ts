import { expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CodexBridge } from '../src/codex/bridge.ts';
import { checkAuth } from '../src/setup.ts';
import { eventually } from './helpers.ts';

// A real child process with scripted app-server frames. No network or user account.
it('logs in, exposes the talk tools, streams once, resumes, interrupts and resets', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sage-codex-'));
  const bin = path.join(root, 'fake.cjs');
  const env = { HOME: root, SAGE_CODEX_BIN: bin, PATH: process.env.PATH };
  fs.writeFileSync(path.join(root, 'SKILL.md'), 'sample-guide');
  fs.writeFileSync(bin, `#!/usr/bin/env node
const write = data => console.log(JSON.stringify(data));
const notify = (method, params) => write({method, params:{threadId:'sid', turnId:'tid', ...params}});
require('node:readline').createInterface({input:process.stdin}).on('line', line => {
  const {id,method,params,result} = JSON.parse(line);
  const reply = result => write({id,result});
  if (method === 'initialize') reply({});
  if (method === 'config/read') reply({config:{}});
  if (method === 'account/read') reply({account:{type:'chatgpt',email:'test@example.com'}});
  if (method === 'thread/start' || method === 'thread/resume') {
    if (!params.developerInstructions.includes('sample-guide') || params.sandbox !== 'workspace-write') process.exit(2);
    if (method === 'thread/start' && !params.dynamicTools.some(t => t.name === 'talk_state')) process.exit(3);
    reply({thread:{id:'sid'},model:method});
  }
  if (method === 'turn/start') {
    reply({turn:{id:'tid'}});
    notify('turn/started',{turn:{id:'tid'}});
    if (params.input[0].text === 'hold') notify('item/agentMessage/delta',{itemId:'hold',delta:'waiting'});
    else write({id:98,method:'item/tool/call',params:{threadId:'sid',turnId:'tid',tool:'talk_state',arguments:{}}});
  }
  if (id === 98) {
    if (!result.success) process.exit(4);
    write({id:99,method:'item/commandExecution/requestApproval',params:{threadId:'sid',turnId:'tid',command:'example'}});
  }
  if (id === 99) {
    if (result.decision !== 'decline') process.exit(5);
    notify('item/agentMessage/delta',{itemId:'a',delta:'ready'});
    notify('item/completed',{item:{id:'a',type:'agentMessage',text:'ready'}});
    notify('turn/completed',{turn:{status:'completed',id:'tid'}});
  }
  if (method === 'turn/interrupt') {
    reply({});
    notify('turn/completed',{turn:{status:'interrupted',id:'tid'}});
  }
});
`, { mode: 0o700 });
  const events: any[] = [];
  const create = () => new CodexBridge({
    root, spine: async () => ({}), layout: async () => { throw Error(); }, build: async () => { throw Error(); },
    log() {}, expectWrite() {}, notify(method, p) { events.push({ method, ...p }); },
    request: async m => m === 'app.state' ? { t: 1, playing: false, selection: [], pinned: false } : { decision: 'deny' },
  }, root, env);
  let bridge = create();
  try {
    expect(await checkAuth(env, root)).toMatchObject({ state: 'login', account: 'test@example.com' });
    await bridge.send({ text: 'test' });
    await eventually(() => events.find(e => e.state === 'idle'));
    expect(events.filter(e => e.text).map(e => e.text)).toEqual(['ready']);
    expect(events.find(e => e.model).model).toBe('thread/start');
    await bridge.close();
    bridge = create();
    events.length = 0;
    await bridge.send({ text: 'hold' });
    await eventually(() => events.some(e => e.text === 'waiting'));
    expect(events.find(e => e.model).model).toBe('thread/resume');
    expect(await bridge.interrupt()).toEqual({ interrupted: true });
    await eventually(() => events.some(e => e.error?.kind === 'interrupted'));
    await bridge.reset();
    events.length = 0;
    await bridge.send({ text: 'test' });
    await eventually(() => events.some(e => e.state === 'idle'));
    expect(events.find(e => e.model).model).toBe('thread/start');
  } finally {
    await bridge.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
}, 20000);
