import type { Derived } from '../../shared/formulas.ts';
import type { CharState, GuildState } from '../../server/model.ts';
import type { EquipSlot, ItemInst } from '../../shared/types.ts';

// ── 이벤트 ───────────────────────────────────────────────
type Fn = (m: any) => void;
const subs = new Map<string, Set<Fn>>();
export const on = (type: string, fn: Fn) => { const s = subs.get(type) ?? new Set(); subs.set(type, s); s.add(fn); return () => s.delete(fn); };
export const emit = (type: string, m: unknown = {}) => subs.get(type)?.forEach(f => f(m));

// ── 서버가 알려 준 상태 (클라이언트는 고치지 않는다) ──────
export type Me = Omit<CharState, 'exp' | 'gold' | 'x' | 'y' | 'hp'> & { bag: ItemInst[]; storage: ItemInst[]; equip: Partial<Record<EquipSlot, ItemInst>>; d: Derived };
export interface CharInfo { id: string; name: string; level: number; cls: string; stage: number; map?: string }
export interface PartyMember { id: string; name: string; level: number; cls: string; stage: number; hp: number; mx: number; map?: string; on: boolean; dead: boolean }
export type GuildInfo = GuildState & { id: string; name: string; need: number; slots: number; storage: ItemInst[]; on: string[] };
export interface TradeSide { gold: number; items: ItemInst[]; locked: boolean; ok: boolean }
export interface Snap { n: number; me: number[]; hp: number; mx: number; sh: number; rs: [number, number]; xp: number; g: number; sp: number; cd: Record<string, number>; bf: string[]; st: string[]; pt: any[]; an: string; fm: number; dd: number; pl: any[][]; mb: any[][]; zn: any[][]; dr: any[][]; fx?: any[] }
export const G = {
  me: null as Me | null, id: '', name: '', dev: false, chars: [] as CharInfo[], snap: null as Snap | null,
  map: '', hard: false, party: null as { leader: string; loot: string; list: PartyMember[] } | null, guild: null as GuildInfo | null,
  friends: [] as { name: string; on: boolean; level?: number; map?: string }[], who: new Map<string, { name: string; cls: string; stage: number; level: number; guild?: string }>(),
  trade: null as { with: string; me: TradeSide; you: TradeSide } | null, chat: [] as { ch: string; from: string; text: string; to?: string; id?: string }[], rank: [] as { name: string; level: number; exp: number; n: number }[],
  dead: false, ping: 0, online: false, cdAt: 0, status: 'off' as 'off' | 'connecting' | 'on' | 'lost',
};
/** shared/rules 의 순수 규칙에 넘길 모양 */
export const rules = () => ({ s: G.me! });

const TOKEN = 'arcadia.token';
const url = () => (import.meta.env.VITE_SERVER_URL as string | undefined) || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
let ws: WebSocket | null = null, charId = '', tries = 0, stopped = false, timer = 0;
export const send = (m: unknown) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
export const token = { get: () => { try { return localStorage.getItem(TOKEN); } catch { return null; } }, set: (v: string | null) => { try { v ? localStorage.setItem(TOKEN, v) : localStorage.removeItem(TOKEN); } catch { /* 저장이 막힌 브라우저 */ } } };

export function connect() {
  clearTimeout(timer); stopped = false; G.status = 'connecting'; emit('net'); const s = ws = new WebSocket(url());
  s.onopen = () => { if (ws !== s) return; tries = 0; G.status = 'on'; emit('net'); const t = token.get(); if (t) send({ t: 'session', token: t }); else emit('nosession'); };
  s.onmessage = e => { if (ws === s) receive(JSON.parse(e.data)); };
  s.onclose = () => { if (ws !== s) return; ws = null; if (stopped) return; G.online = false; /* 다시 입장할 때까지 낡은 순번의 입력을 보내지 않는다 */ G.status = 'lost'; emit('net'); timer = window.setTimeout(connect, Math.min(8000, 500 * 2 ** tries++)); };
}
/** 화면이 다시 보이면 기다리지 않고 바로 잇는다 */
addEventListener('online', () => { if (G.status === 'lost') connect(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && G.status === 'lost') connect(); });
setInterval(() => { if (G.online) send({ t: 'ping', at: performance.now() }); }, 3000);

export function enter(id: string) { charId = id; send({ t: 'enter', id }); }
/** 캐릭터 선택으로: 서버는 접속이 끊기면 저장한 뒤 내보낸다 */
export function leave(logout = false) { charId = ''; reset(); if (logout) token.set(null); const s = ws; ws = null; s?.close(); emit('left'); connect(); }
function reset() { Object.assign(G, { me: null, snap: null, party: null, guild: null, trade: null, online: false, dead: false, map: '' }); G.who.clear(); }

function receive(m: any) {
  switch (m.t) {
    case 's': { G.snap = m; G.cdAt = performance.now(); emit('s', m); if (m.fx) for (const f of m.fx) emit('fx', f); return; }
    case 'token': token.set(m.token); return;
    case 'nosession': token.set(null); charId = ''; break;
    case 'chars': G.chars = m.list; if (charId && G.chars.some(c => c.id === charId)) { enter(charId); return; } break;
    case 'enter': G.id = m.id; G.name = m.name; G.dev = m.dev; G.online = true; G.me = (G.me ?? {}) as Me; break;
    case 'map': G.map = m.map; G.hard = m.hard; G.dead = false; break;
    case 'st': Object.assign(G.me!, m.k); break;
    case 'who': G.who.set(m.id, m); break;
    case 'dead': G.dead = true; break;
    case 'party': G.party = m.list.length ? m : null; break;
    case 'guild': G.guild = m.g; break;
    case 'grank': G.rank = m.list; break;
    case 'friends': G.friends = m.list; break;
    case 'trade': G.trade = m.end ? null : m; break;
    case 'chat': G.chat.push(m); if (G.chat.length > 120) G.chat.shift(); break;
    case 'pong': G.ping = Math.round(performance.now() - m.at); break;
    case 'kicked': stopped = true; charId = ''; reset(); G.status = 'off'; break;
  }
  emit(m.t, m);
}
