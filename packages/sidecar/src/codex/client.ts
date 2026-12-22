import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';

export function codexBinary(env = process.env): string | null {
  const dirs = ['/opt/homebrew/bin', '/usr/local/bin', ...(env.PATH ?? '').split(path.delimiter)];
  for (const file of env.SAGE_CODEX_BIN ? [env.SAGE_CODEX_BIN] : dirs.map(d => path.join(d, 'codex'))) {
    if (!path.isAbsolute(file)) continue;
    try { accessSync(file, constants.X_OK); return file; } catch { /* next */ }
  }
  return null;
}

// JSON is confined to the app-server boundary. Never forward stderr, account data or
// raw protocol frames to the editor transcript.
export type Payload = Record<string, any>;
type Pending = { resolve(value: Payload): void; reject(error: Error): void };

export class CodexClient {
  private child: ChildProcessWithoutNullStreams;
  private seq = 0;
  private pending = new Map<number, Pending>();
  private stopped = false;

  constructor(env: NodeJS.ProcessEnv, cwd: string,
    private event: (method: string, params: Payload) => void = () => {},
    private request: (method: string, params: Payload) => Promise<unknown> = async () => { throw Error('Unsupported request'); },
    private exited: (error: Error) => void = () => {}) {
    const bin = codexBinary(env);
    if (!bin) throw Error('Install Codex CLI or set SAGE_CODEX_BIN to its absolute path.');
    const args = ['app-server', '--listen', 'stdio://'];
    this.child = spawn(bin, args, { cwd, env: { ...env, PATH: [path.dirname(bin), env.PATH].join(path.delimiter) } });
    this.child.stderr.resume();
    this.child.on('error', e => this.close(e));
    this.child.stdin.on('error', e => this.close(e));
    this.child.once('exit', code => this.close(Error('Codex exited (' + code + '). Check the CLI version and configuration.')));
    createInterface({ input: this.child.stdout }).on('line', line => {
      if (this.stopped) return;
      try { this.receive(JSON.parse(line)); } catch { this.close(Error('Invalid Codex app-server message')); }
    });
  }

  private write(frame: Payload) {
    if (!this.stopped) this.child.stdin.write(JSON.stringify(frame) + '\n');
  }

  private receive({ id, method, params, error, result }: Payload) {
    if (!method) {
      const pending = this.pending.get(id);
      this.pending.delete(id);
      if (error) pending?.reject(Error(error.message)); else pending?.resolve(result);
    } else if (id == null) this.event(method, params);
    else void this.request(method, params).then(
      value => this.write({ id, result: value }),
      () => this.write({ id, error: { code: -32601, message: 'Unsupported or declined request' } }),
    );
  }

  call(method: string, params: Payload, timeout = 60000): Promise<Payload> {
    if (this.stopped) return Promise.reject(Error('Codex is closed'));
    const id = ++this.seq;
    const timer = setTimeout(() => this.close(Error(method + ' timed out')), timeout);
    return new Promise<Payload>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.write({ id, method, params });
    }).finally(() => clearTimeout(timer));
  }

  async initialize() {
    await this.call('initialize', { clientInfo: { name: 'sage_talk', title: 'SAGE Talk', version: '1.0' },
      capabilities: { experimentalApi: true } }, 20000);
    this.write({ method: 'initialized' });
  }

  close(error?: Error) {
    if (this.stopped) return;
    this.stopped = true;
    for (const p of this.pending.values()) p.reject(error ?? Error('Codex closed'));
    this.pending.clear();
    this.child.stdin.end();
    this.child.kill();
    if (error) this.exited(error);
  }
}
