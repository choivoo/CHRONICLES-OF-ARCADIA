import { spawn, type ChildProcess } from 'node:child_process';
import { WebSocket } from 'ws';
import { MAP } from '../shared/data/maps.ts';
import { NPC } from '../shared/data/world.ts';
type M = Record<string, any>;
export const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
/** 실제 서버 프로세스를 띄운다. DATABASE_URL 이 있으면 PostgreSQL 로 시험한다 */
export async function serve(port: number, env: Record<string, string> = {}): Promise<ChildProcess> {
  const p = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], { env: { ...process.env, PORT: String(port), ARCADIA_DEV: '1', NODE_ENV: 'test', ...env }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise<void>((ok, no) => { p.stdout!.on('data', d => String(d).includes('서버 시작') && ok()); p.on('exit', c => no(new Error('서버 종료 ' + c))); setTimeout(() => no(new Error('서버 시작 시간 초과')), 20000); }); return p;
}
export const stop = (p: ChildProcess) => new Promise<void>(r => { p.on('exit', () => r()); p.kill('SIGTERM'); });
/** 실제 WebSocket 으로 접속하는 시험용 플레이어 */
export class Bot {
  ws!: WebSocket; log: M[] = []; st: M = {}; snap: M = {}; map: M = {}; id = ''; name = ''; token = ''; chars: M[] = []; party: M | null = null; guild: M | null = null; trade: M | null = null; closed = false; who = new Map<string, M>(); private seq = 0;
  constructor(public port: number, private ip = '') {}
  async open() { this.ws = new WebSocket(`ws://127.0.0.1:${this.port}/ws`, this.ip ? { headers: { 'x-forwarded-for': this.ip } } : {}); this.closed = false; this.ws.on('close', () => { this.closed = true; }); this.ws.on('message', d => this.on(JSON.parse(String(d)))); await new Promise((r, n) => { this.ws.once('open', r); this.ws.once('error', n); }); return this; }
  on(m: M) { if (m.t !== 's') this.log.push(m); switch (m.t) { case 's': this.snap = m; (m.fx ?? []).forEach((f: M) => this.log.push({ ...f, t: 'fx', k: f.t })); break; case 'st': Object.assign(this.st, m.k); break; case 'map': this.map = m; this.snap = {}; this.seq = 0; break; case 'token': this.token = m.token; break; case 'chars': this.chars = m.list; break; case 'enter': this.id = m.id; this.name = m.name; this.st = {}; break; case 'party': this.party = m.list.length ? m : null; break; case 'guild': this.guild = m.g; break; case 'trade': this.trade = m.end ? null : m; break; case 'who': this.who.set(m.id, m); } }
  send(m: M) { this.ws.send(JSON.stringify(m)); }
  async until<T>(f: () => T, what: string, ms = 6000): Promise<NonNullable<T>> { const e = Date.now() + ms; while (Date.now() < e) { const v = f(); if (v) return v as NonNullable<T>; await wait(15); } throw new Error(`시간 초과: ${what}\n최근: ${JSON.stringify(this.log.slice(-6))}`); }
  async ask(m: M, f: (m: M) => boolean, what = m.t) { const from = this.log.length; this.send(m); return this.until(() => this.log.slice(from).find(f), what); }
  refused(m: M) { return this.ask(m, x => x.t === 'msg' && x.kind === 'bad', '거부: ' + m.t); }
  async join(user: string, name: string) { await this.open(); await this.ask({ t: 'register', name: user, pass: 'password1' }, m => m.t === 'chars'); await this.ask({ t: 'create', name }, m => m.t === 'chars'); return this.play(this.chars[0].id); }
  async play(id: string) { await this.ask({ t: 'enter', id }, m => m.t === 'map'); await this.until(() => this.snap.me && this.st.d, '첫 스냅샷'); return this; }
  async dev(m: M) { this.send({ t: 'dev', ...m }); await wait(260); }
  async at(npc: string) { const n = NPC[npc]; if (this.map.map !== n.map) await this.dev({ map: n.map }); const p = MAP[n.map].npcs.find(x => x.id === npc)!; await this.dev({ x: p.c * 32 + 16, y: p.r * 32 }); }
  hold(bits: number, frames: number) { const q = Array.from({ length: frames }, () => [++this.seq, bits]); this.send({ t: 'i', k: this.map.key, q }); }
  async walk(bits: number, frames: number) { for (let i = 0; i < frames; i += 3) { this.hold(bits, 3); await wait(100); } await wait(100); }
  get x() { return this.snap.me?.[2] as number; } get y() { return this.snap.me?.[3] as number; }
  item(def: string) { return this.st.bag.find((i: M) => i.def === def); }
}
