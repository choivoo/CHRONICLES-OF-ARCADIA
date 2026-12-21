import { randomUUID } from 'node:crypto';
import type { EquipSlot, ItemInst } from '../shared/types.ts';
import { CLASS } from '../shared/data/classes/index.ts';
import { ITEM } from '../shared/data/items.ts';
import { MAP, spawnPoint } from '../shared/data/maps.ts';
import { QUEST } from '../shared/data/quests.ts';
import { PARTY_MAX } from '../shared/formulas.ts';
import { newBody } from '../shared/physics.ts';
import { RES_MAX, newRes } from '../shared/resource.ts';
import type { Guild, GuildPerm, GuildRank, Party, Player, Trade } from './model.ts';
import type { CharRow, GuildRow, ItemRow, Store } from './store.ts';
import { World, now } from './world.ts';
import * as P from './progress.ts';
import { count, need, say } from './progress.ts';

export const GUILD_COST = 10000, GUILD_LEVEL = 20; export const guildNeed = (l: number) => 5000 * l * l; export const guildCap = (l: number) => 20 + l * 4; export const guildSlots = (l: number) => 40 + l * 10;
const PERMS: GuildPerm[] = ['invite', 'kick', 'withdraw', 'notice', 'quest']; const NAME = /^[가-힣a-zA-Z0-9]{2,10}$/;
/** 끊긴 뒤 캐릭터가 월드에 남는 시간 / 파티·세션을 붙들어 두는 시간 */
export const LINGER = 15000, KEEP = 180000;

export interface Conn { send(m: unknown): void; close(): void; account: string | null; player: Player | null; ip: string }
type Msg = Record<string, unknown> & { t: string };
const str = (v: unknown, max = 64): string => { need(typeof v === 'string' && v.length > 0 && v.length <= max, '요청 형식이 올바르지 않습니다'); return v as string; };
/** 데이터 표의 키로 쓰는 문자열. 객체 원형의 속성 이름은 거른다 */
const key = (v: unknown): string => { const s = str(v); need(/^[\w-]+$/.test(s) && !(s in Object.prototype), '요청 형식이 올바르지 않습니다'); return s; };

export class Game {
  world = new World(); parties = new Map<string, Party>(); guilds = new Map<string, Guild>(); private dirtyGuilds = new Set<Guild>(); private conns = new Map<Player, Conn>();
  private loading = new Map<string, Promise<CharRow | null>>(); private flushing: Promise<void> = Promise.resolve(); private n = 0; private fails = new Map<string, { n: number; at: number }>();
  constructor(public store: Store, public dev = false) { P.bindGuild(id => id ? this.guilds.get(id) : undefined, g => this.dirtyGuilds.add(g)); }
  async init() { await this.store.init(); for (const g of await this.store.loadGuilds()) this.guilds.set(g.id, { id: g.id, name: g.name, s: g.state, storage: g.items.map(({ place: _p, ...i }) => i) }); }
  get online() { return [...this.world.chars.values()].filter(p => p.online); }

  // ── 접속 ─────────────────────────────────────────────────
  private throttle(c: Conn) { const f = this.fails.get(c.ip); need(!f || now() - f.at > 60000 || f.n < 12, '시도가 너무 많습니다. 1분 뒤에 다시 해 주세요'); }
  private failed(c: Conn) { const f = this.fails.get(c.ip); if (!f || now() - f.at > 60000) this.fails.set(c.ip, { n: 1, at: now() }); else f.n++; }
  async message(c: Conn, m: Msg) {
    try {
      if (!c.account) return await this.auth(c, m); if (!c.player) return await this.lobby(c, m);
      this.command(c.player, m);
    } catch (e) { if (e instanceof P.Refuse) c.send({ t: 'msg', text: e.message, kind: 'bad', for: m.t }); else { console.error('[명령 오류]', m?.t, e); c.send({ t: 'msg', text: '처리하지 못했습니다', kind: 'bad' }); } }
  }
  private async auth(c: Conn, m: Msg) {
    if (m.t === 'session') { const a = await this.store.session(str(m.token, 100)); if (!a) return c.send({ t: 'nosession' }); c.account = a; return this.chars(c); }
    need(m.t === 'login' || m.t === 'register', '먼저 로그인해 주세요'); this.throttle(c); const name = str(m.name, 20).toLowerCase(), pass = str(m.pass, 72); need(/^[a-z0-9_]{4,20}$/.test(name), '아이디는 영문 소문자·숫자 4~20자입니다');
    if (m.t === 'register') { need(pass.length >= 8, '비밀번호는 8자 이상이어야 합니다'); this.failed(c); const id = await this.store.createAccount(name, pass); need(id, '이미 있는 아이디입니다'); c.account = id; }
    else { const id = await this.store.login(name, pass); if (!id) { this.failed(c); need(false, '아이디 또는 비밀번호가 맞지 않습니다'); } c.account = id; }
    c.send({ t: 'token', token: await this.store.createSession(c.account!) }); await this.chars(c);
  }
  private async chars(c: Conn) { c.send({ t: 'chars', list: await this.store.listChars(c.account!) }); }
  private async lobby(c: Conn, m: Msg) {
    switch (m.t) {
      case 'chars': return this.chars(c);
      case 'create': { const name = str(m.name, 20); need(NAME.test(name), '이름은 한글·영문·숫자 2~10자입니다'); need((await this.store.listChars(c.account!)).length < 6, '캐릭터는 6명까지 만들 수 있습니다'); const state = P.newState();
        const items: ItemRow[] = [{ ...P.newInst('wp_sword_1'), place: 'equip:weapon' }, { ...P.newInst('hp_1', 20), place: 'bag' }, { ...P.newInst('scroll_town', 3), place: 'bag' }]; need(await this.store.createChar({ id: randomUUID(), account: c.account!, name, state, items }), '이미 있는 이름입니다'); return this.chars(c); }
      case 'delete': { const id = str(m.id); need(!this.world.chars.has(id) && !this.loading.has(id), '아직 접속 중인 캐릭터입니다. 잠시 뒤 다시 시도하세요'); const row = await this.store.loadChar(c.account!, id); need(row && row.name === m.name, '이름이 일치하지 않습니다'); const g = row!.state.guild && this.guilds.get(row!.state.guild); if (g) { need(g.s.members[id]?.rank !== 'master', '길드장은 먼저 길드를 넘기거나 해산해야 합니다'); delete g.s.members[id]; this.dirtyGuilds.add(g); } await this.store.deleteChar(c.account!, id); return this.chars(c); }
      case 'enter': return this.enter(c, str(m.id));
      default: need(false, '먼저 캐릭터를 선택해 주세요');
    }
  }
  private async enter(c: Conn, id: string) {
    let p = this.world.chars.get(id);
    if (!p) {
      need(!this.loading.has(id), '이미 접속하는 중입니다'); const job = this.flushing.then(() => this.store.loadChar(c.account!, id)); this.loading.set(id, job);
      try { const row = await job; need(row, '캐릭터를 찾을 수 없습니다'); p = this.build(row!); this.world.chars.set(id, p); } finally { this.loading.delete(id); }
    }
    need(p.account === c.account, '캐릭터를 찾을 수 없습니다'); const old = this.conns.get(p); if (old && old !== c) { old.send({ t: 'kicked' }); old.player = null; old.close(); }
    const back = !!p.room; this.conns.set(p, c); c.player = p; p.send = m => c.send(m); p.online = true; p.sent = {}; p.known.clear(); p.queue = []; p.ack = 0;
    c.send({ t: 'enter', id: p.id, name: p.name, back, dev: this.dev }); this.sync(p);
    if (p.room) { const r = p.room; p.warp++; c.send({ t: 'map', map: r.map.id, x: p.body.x, y: p.body.y, hard: r.hard, warp: p.warp, key: r.key }); if (p.dead) c.send({ t: 'dead' }); }
    else { const m = MAP[p.s.map] && !MAP[p.s.map].instance ? p.s.map : p.s.home; const at = p.s.x > 0 && m === p.s.map && p.s.y > 0 && p.s.y < MAP[m].rows * 32 ? { x: p.s.x, y: p.s.y } : undefined; this.world.enter(p, m, undefined, at); }
    if (p.party) this.partyInfo(p.party); this.guildInfo(p); for (const f of this.online) if (f.s.friends.includes(p.name)) { say(f, `친구 ${p.name}님이 접속했습니다`); this.friends(f); } this.friends(p);
  }
  private build(row: CharRow): Player {
    const s = Object.assign(P.newState(), row.state); if (s.guild && !this.guilds.get(s.guild)?.s.members[row.id]) s.guild = null;
    const p = { id: row.id, account: row.account, name: row.name, s, bag: [], storage: [], equip: {}, send: () => {}, online: true, lastSeen: now(), room: null, body: newBody(0, 0), queue: [], ack: 0, budget: 6, idleTicks: 0, warp: 0, hp: s.hp, res: newRes(CLASS[s.cls].resource), cds: {}, basicAt: 0, buffs: new Map(), shield: 0, shieldUntil: 0, statuses: new Map(), dead: false, invuln: 0, combatAt: 0, stillAt: 0, reviveCd: 0, counter: null, form: null, pets: [], noHit: 0, anim: 'idle', animUntil: 0, trade: null, party: null, invites: new Map(), hard: false, dirty: true, look: '', chatAt: [], saveDirty: false, sent: {}, known: new Map(), useAt: 0 } as unknown as Player;
    for (const { place, ...i } of row.items) { if (!ITEM[i.def]) continue; if (place === 'bag') p.bag.push(i); else if (place === 'storage') p.storage.push(i); else p.equip[place.split(':')[1] as EquipSlot] = i; }
    P.refresh(p); p.hp = Math.max(1, Math.min(p.d.hp, s.hp)); return p;
  }
  disconnect(c: Conn) { const p = c.player; if (!p || this.conns.get(p) !== c) return; this.conns.delete(p); p.online = false; p.lastSeen = now(); p.send = () => {}; p.queue = []; this.cancelTrade(p, '상대의 접속이 끊겨 교환이 취소되었습니다'); if (p.party) this.partyInfo(p.party); }

  // ── 저장 ─────────────────────────────────────────────────
  private row(p: Player): CharRow {
    const inst = p.room?.map.instance; if (p.room && !p.dead) { p.s.hp = Math.ceil(p.hp); p.s.map = inst ? p.s.home : p.room.map.id; p.s.x = inst ? 0 : Math.round(p.body.x); p.s.y = inst ? 0 : Math.round(p.body.y); } else if (p.dead) { p.s.map = p.s.home; p.s.x = p.s.y = 0; p.s.hp = Math.round(p.d.hp / 2); }
    return { id: p.id, account: p.account, name: p.name, state: structuredClone(p.s), items: [...p.bag.map(i => ({ ...i, place: 'bag' })), ...p.storage.map(i => ({ ...i, place: 'storage' })), ...Object.entries(p.equip).filter(([, i]) => i).map(([s, i]) => ({ ...i!, place: 'equip:' + s }))] };
  }
  /**
   * 바뀐 모든 소유자를 같은 순간의 상태로 한 트랜잭션에 저장한다.
   * 교환·길드창고처럼 물건이 주인을 옮겨도 양쪽이 항상 함께 기록되므로 소실·복제가 생기지 않는다.
   */
  flush(): Promise<void> {
    const run = async () => {
      const ps = [...this.world.chars.values()].filter(p => p.saveDirty || p.dirty), gs = [...this.dirtyGuilds]; if (!ps.length && !gs.length) return;
      const chars = ps.map(p => this.row(p)); const guilds: GuildRow[] = gs.filter(g => this.guilds.has(g.id)).map(g => ({ id: g.id, name: g.name, state: structuredClone(g.s), items: g.storage.map(i => ({ ...i, place: 'guild' })) })); ps.forEach(p => { p.saveDirty = p.dirty; }); this.dirtyGuilds.clear();
      try { await this.store.save({ chars, guilds }); } catch (e) { ps.forEach(p => { p.saveDirty = true; }); gs.forEach(g => this.dirtyGuilds.add(g)); throw e; }
    };
    const job = this.flushing.then(run); this.flushing = job.catch(e => console.error('[저장 실패]', (e as Error).message)); return job;
  }
  private leaving = new Set<Player>();
  private async retire(p: Player) { this.leaving.add(p); try { p.saveDirty = true; await this.flush(); if (p.online || p.saveDirty) return; if (p.party) this.leaveParty(p); if (p.saveDirty || p.dirty) return; this.world.leave(p); this.world.chars.delete(p.id); } catch { /* 저장이 될 때까지 메모리에 남겨 둔다 */ } finally { this.leaving.delete(p); } }

  // ── 주기 처리 ────────────────────────────────────────────
  tick() {
    this.n++; this.world.step(); const n = now();
    if (this.n % 2 === 0) for (const r of this.world.rooms.values()) { const fx = r.fx; r.fx = []; for (const p of r.players) if (p.online) { for (const o of r.players) if (o !== p && p.known.get(o.id) !== o.look) { p.known.set(o.id, o.look); p.send({ t: 'who', id: o.id, ...JSON.parse(o.look || '{}') }); } const s = this.world.snapshot(p) as Record<string, unknown>; if (fx.length) s.fx = fx; p.send(s); } }
    if (this.n % 6 === 0) for (const p of this.world.chars.values()) if (p.dirty) { p.dirty = false; p.saveDirty = true; this.sync(p); }
    if (this.n % 15 === 0) for (const pt of this.parties.values()) this.partyInfo(pt);
    if (this.n % 300 === 0) for (const p of this.online) { P.bump(p, 'playtime', 10); p.saveDirty = true; for (const [k, v] of p.invites) if (v.until < n) p.invites.delete(k); }
    if (this.n % 30 === 0) for (const p of [...this.world.chars.values()]) if (!p.online && !this.leaving.has(p)) { if (p.room && n - p.lastSeen > LINGER) { this.row(p); this.world.leave(p); p.saveDirty = true; } if (n - p.lastSeen > (p.party ? KEEP : LINGER + 1000)) void this.retire(p); }
  }
  /** 바뀐 항목만 골라 보낸다 */
  private sync(p: Player) {
    const g = p.s.guild ? this.guilds.get(p.s.guild) : undefined; p.look = JSON.stringify({ name: p.name, cls: p.s.cls, stage: p.s.stage, level: p.s.level, guild: g?.name }); if (!p.online) return;
    const { exp: _e, gold: _g, x: _x, y: _y, hp: _h, ...rest } = p.s; const full: Record<string, unknown> = { ...rest, counters: Object.fromEntries(Object.entries(p.s.counters).filter(([k]) => !k.startsWith('day.'))), bag: p.bag, storage: p.storage, equip: p.equip, d: p.d };
    const k: Record<string, unknown> = {}; for (const [a, v] of Object.entries(full)) { const j = JSON.stringify(v) ?? 'null'; if (p.sent[a] !== j) { p.sent[a] = j; k[a] = v; } } if (Object.keys(k).length) p.send({ t: 'st', k });
  }

  // ── 명령 ─────────────────────────────────────────────────
  private find(name: unknown) { const n = str(name, 20); const q = this.online.find(p => p.name === n); need(q, `${n}님은 접속해 있지 않습니다`); return q!; }
  command(p: Player, m: Msg) {
    const w = this.world; const live = () => need(!p.dead && p.room, '지금은 할 수 없습니다'); const inTrade = () => need(!p.trade, '교환 중에는 할 수 없습니다');
    switch (m.t) {
      case 'i': { need(Array.isArray(m.q) && m.q.length <= 30, '입력이 올바르지 않습니다'); if (m.k !== p.room?.key) return; for (const e of m.q as unknown[]) { if (Array.isArray(e) && Number.isInteger(e[0]) && Number.isInteger(e[1]) && e[0] > p.ack && e[0] > (p.queue.at(-1)?.[0] ?? 0) && p.queue.length < 45) p.queue.push([e[0], e[1] & 31]); } return; }
      case 'a': return w.basic(p);
      case 'c': return w.cast(p, key(m.id));
      case 'up': live(); if (!w.interact(p)) w.portal(p, m.hard === true); return;
      case 'respawn': return w.respawn(p);
      case 'warp': { live(); inTrade(); const id = key(m.map); need(MAP[id]?.cat === 'town' || MAP[id]?.cat === 'village', '빠른 이동은 도시와 마을로만 갈 수 있습니다'); need(p.s.visited.includes(id), '아직 가 보지 않은 곳입니다'); need(now() - p.combatAt > 5000, '전투 중에는 이동할 수 없습니다'); P.pay(p, 20 + p.s.level * 5); return w.enter(p, id); }
      case 'use': return this.use(p, str(m.uid));
      case 'equip': live(); inTrade(); return P.bagOps.equip(p, str(m.uid));
      case 'unequip': live(); inTrade(); return P.bagOps.unequip(p, key(m.slot) as EquipSlot);
      case 'buy': live(); inTrade(); return P.bagOps.buy(p, key(m.id), m.n as number);
      case 'sell': live(); inTrade(); return P.bagOps.sell(p, str(m.uid), m.n as number);
      case 'store': live(); inTrade(); return P.bagOps.store(p, str(m.uid), m.n as number, m.out === true);
      case 'dismantle': live(); inTrade(); return P.bagOps.dismantle(p, str(m.uid));
      case 'craft': live(); inTrade(); return P.bagOps.craft(p, key(m.id));
      case 'enhance': live(); inTrade(); P.bagOps.enhance(p, str(m.uid)); return;
      case 'repair': live(); inTrade(); return P.bagOps.repair(p);
      case 'rank': return P.rankUp(p, key(m.id));
      case 'bar': { need(Array.isArray(m.bar) && m.bar.length <= 8, '단축칸이 올바르지 않습니다'); const own = new Set(CLASS[p.s.cls].skills.filter(s => s.type === 'active' && s.stage <= p.s.stage && s.unlock <= p.s.level).map(s => s.id)); const b = (m.bar as string[]).filter(x => own.has(x)); need(new Set(b).size === b.length, '같은 기술이 겹칩니다'); p.s.bar = b; p.dirty = true; return; }
      case 'class': live(); inTrade(); return P.switchClass(p, key(m.id));
      case 'accept': live(); return P.accept(p, key(m.id));
      case 'finish': { live(); inTrade(); const q = QUEST[key(m.id)]; need(q, '없는 의뢰입니다'); if (q.rewards.advance) P.nearRole(p, ['스승']); else if (q.giver && !q.objectives.some(o => ['visit', 'secret', 'region'].includes(o.type))) P.nearNpc(p, q.giver); return P.finish(p, q.id, m.choice === undefined ? undefined : key(m.choice)); }
      case 'abandon': return P.abandon(p, key(m.id));
      case 'chat': return this.chat(p, m);
      case 'friend': { const n = str(m.name, 20); if (m.del) p.s.friends = p.s.friends.filter(f => f !== n); else { need(n !== p.name, '자신은 추가할 수 없습니다'); this.find(n); need(p.s.friends.length < 60, '친구는 60명까지입니다'); need(!p.s.friends.includes(n), '이미 친구입니다'); p.s.friends.push(n); } p.dirty = true; return this.friends(p); }
      case 'friends': return this.friends(p);
      case 'invite': return this.invite(p, m);
      case 'answer': return this.answer(p, str(m.id), m.yes === true);
      case 'party': return this.partyCmd(p, m);
      case 'guild': return this.guildCmd(p, m);
      case 'trade': return this.tradeCmd(p, m);
      case 'ping': return p.send({ t: 'pong', at: m.at });
      case 'dev': need(this.dev, '알 수 없는 명령입니다'); return this.devCmd(p, m);
      default: need(false, '알 수 없는 명령입니다');
    }
  }
  private use(p: Player, uid: string) {
    need(!p.dead && p.room, '지금은 할 수 없습니다'); need(!p.trade, '교환 중에는 할 수 없습니다'); const it = p.bag.find(i => i.uid === uid), u = it && ITEM[it.def].use; need(it && u, '사용할 수 없는 물건입니다'); need(now() >= p.useAt, '아직 다시 사용할 수 없습니다'); const w = this.world;
    if (u.rez) { const t = p.party?.members.find(q => q.dead && q.room === p.room && Math.abs(q.body.x - p.body.x) < 220); need(t, '곁에 쓰러진 동료가 없습니다'); w.rezz(t!, p); }
    if (u.town) need(now() - p.combatAt > 3000, '전투 중에는 쓸 수 없습니다'); P.detach(p.bag, uid, 1); p.useAt = now() + 800; p.dirty = true;
    if (u.hp) w.heal(p, u.hp); if (u.buff) w.addBuff(p, u.buff, 300);
    if (u.mp) { const k = CLASS[p.s.cls].resource, r = p.res; if (k === 'heat') { r.v = Math.max(0, r.v - u.mp); r.lock = 0; } else if (k === 'balance') r.v *= 0.3; else if (k === 'blood') w.heal(p, p.d.hp * u.mp / 500); else { r.lock = 0; r.v = Math.min(RES_MAX[k], r.v + RES_MAX[k] * u.mp / 100); } }
    if (u.town) w.enter(p, p.s.home);
  }
  private chat(p: Player, m: Msg) {
    const text = str(m.text, 120).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, '').trim(); need(text, '내용을 입력하세요'); const n = now(); p.chatAt = p.chatAt.filter(t => n - t < 6000); need(p.chatAt.length < 5, '말이 너무 빠릅니다. 잠시 뒤에 해 주세요'); p.chatAt.push(n);
    const out = { t: 'chat', ch: m.ch, from: p.name, id: p.id, text }; const all = (ps: Iterable<Player>) => { for (const q of ps) q.send(out); };
    switch (m.ch) { case 'map': return all(p.room?.players ?? []); case 'world': return all(this.online); case 'party': need(p.party, '파티가 없습니다'); return all(p.party!.members);
      case 'guild': { const g = p.s.guild; need(g, '길드가 없습니다'); return all(this.online.filter(q => q.s.guild === g)); } case 'whisper': { const q = this.find(m.to); q.send(out); if (q !== p) p.send({ ...out, to: q.name }); return; } default: need(false, '없는 대화방입니다'); }
  }
  private friends(p: Player) { p.send({ t: 'friends', list: p.s.friends.map(n => { const q = this.online.find(x => x.name === n); return { name: n, on: !!q, level: q?.s.level, map: q?.room?.map.name }; }) }); }

  // ── 초대 (파티·길드·교환 공용) ───────────────────────────
  private invite(p: Player, m: Msg) {
    const q = this.find(m.name); need(q !== p, '자신은 초대할 수 없습니다'); const kind = m.kind; need(kind === 'party' || kind === 'guild' || kind === 'trade', '잘못된 초대입니다');
    if (kind === 'party') { need(!q.party, '이미 파티가 있는 상대입니다'); need(!p.party || p.party.leader === p.id, '파티장만 초대할 수 있습니다'); need((p.party?.members.length ?? 1) < PARTY_MAX, `파티는 ${PARTY_MAX}명까지입니다`); }
    if (kind === 'guild') { this.perm(p, 'invite'); need(!q.s.guild, '이미 길드가 있는 상대입니다'); }
    if (kind === 'trade') { need(q.room === p.room && Math.abs(q.body.x - p.body.x) < 300, '가까이 있는 상대와만 교환할 수 있습니다'); need(!p.trade && !q.trade, '이미 교환 중입니다'); }
    need(q.invites.size < 10, '상대에게 초대가 너무 많이 쌓여 있습니다'); need(![...q.invites.values()].some(i => i.id === p.id && i.kind === kind && i.until > now()), '이미 초대했습니다');
    const id = randomUUID(); q.invites.set(id, { kind, from: p.name, id: p.id, until: now() + 30000 }); q.send({ t: 'invite', id, kind, from: p.name, guild: kind === 'guild' ? this.guilds.get(p.s.guild!)!.name : undefined }); say(p, `${q.name}님에게 ${{ party: '파티', guild: '길드', trade: '교환' }[kind]} 신청을 보냈습니다`);
  }
  private answer(p: Player, id: string, yes: boolean) {
    const i = p.invites.get(id); need(i && i.until > now(), '만료된 초대입니다'); p.invites.delete(id); const f = this.world.chars.get(i!.id); need(f?.online, '상대가 접속해 있지 않습니다'); if (!yes) return say(f!, `${p.name}님이 거절했습니다`, 'bad');
    if (i!.kind === 'party') { need(!p.party, '이미 파티가 있습니다'); need(!f!.party || f!.party.leader === f!.id, '상대가 더는 파티장이 아닙니다'); let pt = f!.party; if (!pt) { pt = { id: randomUUID().slice(0, 8), leader: f!.id, members: [f!], loot: 'free', turn: 0 }; f!.party = pt; this.parties.set(pt.id, pt); } need(pt.members.length < PARTY_MAX, '파티가 가득 찼습니다'); pt.members.push(p); p.party = pt; pt.members.forEach(q => say(q, `${p.name}님이 파티에 들어왔습니다`, 'good')); this.partyInfo(pt); }
    if (i!.kind === 'guild') { const g = this.perm(f!, 'invite'); need(!p.s.guild, '이미 길드가 있습니다'); need(Object.keys(g.s.members).length < guildCap(g.s.level), '길드 정원이 가득 찼습니다'); g.s.members[p.id] = { name: p.name, rank: 'member', contrib: 0 }; p.s.guild = g.id; p.dirty = true; this.guildAll(g, `${p.name}님이 길드에 들어왔습니다`); }
    if (i!.kind === 'trade') { need(!p.trade && !f!.trade, '이미 교환 중입니다'); need(p.room && p.room === f!.room && !p.dead && !f!.dead, '같은 곳에 있어야 합니다'); const t: Trade = { id: randomUUID(), a: f!, b: p, offer: { [f!.id]: { uids: [], gold: 0 }, [p.id]: { uids: [], gold: 0 } }, locked: {}, ok: {}, busy: false }; f!.trade = p.trade = t; this.tradeInfo(t); }
  }

  // ── 파티 ─────────────────────────────────────────────────
  private partyInfo(pt: Party) { const list = pt.members.map(q => ({ id: q.id, name: q.name, level: q.s.level, cls: q.s.cls, stage: q.s.stage, hp: Math.ceil(q.hp), mx: q.d.hp, map: q.room?.map.id, on: q.online, dead: q.dead })); const j = JSON.stringify({ l: list, leader: pt.leader, loot: pt.loot }); for (const q of pt.members) if (q.online && q.sent.$party !== j) { q.sent.$party = j; q.send({ t: 'party', leader: pt.leader, loot: pt.loot, list }); } }
  leaveParty(p: Player, why = '파티에서 나갔습니다') { const pt = p.party; if (!pt) return; pt.members = pt.members.filter(q => q !== p); p.party = null; delete p.sent.$party; p.send({ t: 'party', list: [] }); pt.members.forEach(q => say(q, `${p.name}님이 ${why}`)); if (pt.leader === p.id && pt.members.length) pt.leader = (pt.members.find(q => q.online) ?? pt.members[0]).id; if (pt.members.length < 2) this.disband(pt); else this.partyInfo(pt); }
  private disband(pt: Party) { for (const q of pt.members) { q.party = null; delete q.sent.$party; q.send({ t: 'party', list: [] }); say(q, '파티가 해산되었습니다'); } pt.members = []; this.parties.delete(pt.id); }
  private partyCmd(p: Player, m: Msg) {
    const pt = p.party; need(pt, '파티가 없습니다'); if (m.op === 'leave') return this.leaveParty(p); need(pt!.leader === p.id, '파티장만 할 수 있습니다'); const who = () => { const q = pt!.members.find(q => q.id === m.id); need(q && q !== p, '파티원을 찾을 수 없습니다'); return q!; };
    switch (m.op) { case 'kick': return this.leaveParty(who(), '파티에서 내보내졌습니다'); case 'lead': pt!.leader = who().id; return this.partyInfo(pt!); case 'loot': need(m.loot === 'free' || m.loot === 'turn', '잘못된 분배 방식입니다'); pt!.loot = m.loot as 'free'; return this.partyInfo(pt!); case 'disband': return this.disband(pt!); default: need(false, '잘못된 요청입니다'); }
  }

  // ── 길드 ─────────────────────────────────────────────────
  private perm(p: Player, k: GuildPerm): Guild { const g = p.s.guild ? this.guilds.get(p.s.guild) : undefined; need(g, '길드가 없습니다'); const me = g!.s.members[p.id]; need(me && (me.rank === 'master' || g!.s.perms[me.rank].includes(k)), '그 일을 할 권한이 없습니다'); return g!; }
  private guildInfo(p: Player) { const g = p.s.guild ? this.guilds.get(p.s.guild) : undefined; const on = new Set(this.online.map(q => q.id)); p.send({ t: 'guild', g: g ? { id: g.id, name: g.name, ...g.s, need: guildNeed(g.s.level), slots: guildSlots(g.s.level), storage: g.storage, on: Object.keys(g.s.members).filter(i => on.has(i)) } : null }); }
  private guildAll(g: Guild, text?: string) { this.dirtyGuilds.add(g); for (const q of this.online) if (q.s.guild === g.id) { if (text) say(q, text); this.guildInfo(q); } }
  private guildExp(g: Guild, n: number) { g.s.exp += n; while (g.s.exp >= guildNeed(g.s.level) && g.s.level < 20) { g.s.exp -= guildNeed(g.s.level); g.s.level++; this.guildAll(g, `길드가 ${g.s.level}레벨이 되었습니다!`); } }
  private guildCmd(p: Player, m: Msg) {
    need(!p.trade, '교환 중에는 할 수 없습니다'); const outsider = () => need(!p.s.guild, '이미 길드가 있습니다');
    if (m.op === 'info') return this.guildInfo(p);
    if (m.op === 'rank') return p.send({ t: 'grank', list: [...this.guilds.values()].map(g => ({ name: g.name, level: g.s.level, exp: g.s.exp, n: Object.keys(g.s.members).length })).sort((a, b) => b.level - a.level || b.exp - a.exp).slice(0, 50) });
    if (m.op === 'create') { outsider(); P.nearRole(p, ['길드관리인']); const name = str(m.name, 20); need(NAME.test(name), '길드 이름은 한글·영문·숫자 2~10자입니다'); need(p.s.level >= GUILD_LEVEL, `레벨 ${GUILD_LEVEL}부터 만들 수 있습니다`); need(![...this.guilds.values()].some(g => g.name === name), '이미 있는 길드 이름입니다'); P.pay(p, GUILD_COST); const g: Guild = { id: randomUUID(), name, storage: [], s: { level: 1, exp: 0, gold: 0, notice: '함께해서 반갑습니다.', members: { [p.id]: { name: p.name, rank: 'master', contrib: 0 } }, perms: { master: [...PERMS], officer: ['invite', 'kick', 'withdraw', 'notice', 'quest'], member: [] }, quests: {}, done: {} } }; this.guilds.set(g.id, g); p.s.guild = g.id; p.dirty = true; this.guildAll(g, `길드 「${name}」을(를) 세웠습니다!`); return; }
    const g = p.s.guild ? this.guilds.get(p.s.guild) : undefined; need(g, '길드가 없습니다'); const me = g!.s.members[p.id]; need(me, '길드원이 아닙니다'); const s = g!.s; const RANK = { master: 2, officer: 1, member: 0 };
    const other = () => { const id = key(m.id); const o = s.members[id]; need(o && id !== p.id, '길드원을 찾을 수 없습니다'); return [id, o] as const; }; const master = () => need(me.rank === 'master', '길드장만 할 수 있습니다');
    const out = (id: string) => { delete s.members[id]; const q = this.world.chars.get(id); if (q) { q.s.guild = null; q.dirty = true; this.guildInfo(q); } };
    switch (m.op) {
      case 'leave': need(me.rank !== 'master', '길드장은 먼저 자리를 넘기거나 해산해야 합니다'); out(p.id); return this.guildAll(g!, `${p.name}님이 길드를 떠났습니다`);
      case 'kick': { this.perm(p, 'kick'); const [id, o] = other(); need(RANK[me.rank] > RANK[o.rank], '같거나 높은 직위는 내보낼 수 없습니다'); out(id); return this.guildAll(g!, `${o.name}님이 길드에서 내보내졌습니다`); }
      case 'promote': { master(); const [id, o] = other(); const r = m.rank as GuildRank; need(r === 'master' || r === 'officer' || r === 'member', '잘못된 직위입니다'); if (r === 'master') me.rank = 'officer'; s.members[id].rank = r; return this.guildAll(g!, `${o.name}님의 직위가 바뀌었습니다`); }
      case 'perm': { master(); const r = m.rank as 'officer' | 'member'; need(r === 'officer' || r === 'member', '잘못된 직위입니다'); need(PERMS.includes(m.perm as GuildPerm), '잘못된 권한입니다'); const k = m.perm as GuildPerm; s.perms[r] = s.perms[r].includes(k) ? s.perms[r].filter(x => x !== k) : [...s.perms[r], k]; return this.guildAll(g!); }
      case 'notice': this.perm(p, 'notice'); s.notice = str(m.text, 100); return this.guildAll(g!, '길드 공지가 바뀌었습니다');
      case 'donate': { const n = count(m.gold, 1e8); P.pay(p, n); s.gold += n; me.contrib += n; P.event(p, 'donate', '', n); this.guildExp(g!, Math.floor(n / 10)); return this.guildAll(g!, `${p.name}님이 ${n}골드를 기부했습니다`); }
      case 'put': { P.nearRole(p, ['길드관리인', '창고지기']); const it = p.bag.find(i => i.uid === m.uid); need(it, '물건을 찾을 수 없습니다'); need(!ITEM[it!.def].classId, '직업 전용 장비는 맡길 수 없습니다'); need(P.roomFor(g!.storage, it!.def, guildSlots(s.level)), '길드 창고가 가득 찼습니다'); P.give(g!.storage, P.detach(p.bag, it!.uid, count(m.n)), guildSlots(s.level)); p.dirty = true; return this.guildAll(g!); }
      case 'take': { this.perm(p, 'withdraw'); P.nearRole(p, ['길드관리인', '창고지기']); const it = g!.storage.find(i => i.uid === m.uid); need(it, '물건을 찾을 수 없습니다'); need(P.roomFor(p.bag, it!.def), '가방이 가득 찼습니다'); P.give(p.bag, P.detach(g!.storage, it!.uid, count(m.n))); p.dirty = true; return this.guildAll(g!); }
      case 'quest': { this.perm(p, 'quest'); const q = QUEST[key(m.id)]; need(q?.guild, '길드 의뢰가 아닙니다'); const wk = P.period('weekly'); if (s.quests[q.id]) { need(P.complete(q, s.quests[q.id].n), '아직 목표를 마치지 못했습니다'); delete s.quests[q.id]; s.done[q.id] = wk; this.guildExp(g!, q.rewards.exp); s.gold += q.rewards.gold; for (const o of this.online) if (o.s.guild === g!.id) { o.s.gold += q.rewards.gold; o.dirty = true; } return this.guildAll(g!, `길드 의뢰 「${q.title}」 완수! 접속한 길드원 모두가 ${q.rewards.gold}골드를 받았습니다`); } need(s.done[q.id] !== wk, '이번 주에는 이미 마쳤습니다'); need(Object.keys(s.quests).length < 3, '길드 의뢰는 3개까지 진행할 수 있습니다'); s.quests[q.id] = { n: q.objectives.map(() => 0) }; return this.guildAll(g!, `길드 의뢰 「${q.title}」을(를) 시작했습니다`); }
      case 'disband': { master(); need(Object.keys(s.members).length === 1, '다른 길드원이 모두 나간 뒤에 해산할 수 있습니다'); need(!g!.storage.length, '길드 창고를 먼저 비워 주세요'); p.s.gold += s.gold; p.s.guild = null; p.dirty = true; this.guilds.delete(g!.id); this.dirtyGuilds.delete(g!); this.flushing = this.flushing.then(() => this.store.deleteGuild(g!.id)).catch(e => console.error('[길드 삭제 실패]', e.message)); this.guildInfo(p); return say(p, '길드를 해산했습니다'); }
      default: need(false, '잘못된 요청입니다');
    }
  }

  // ── 교환 ─────────────────────────────────────────────────
  private tradeInfo(t: Trade) { for (const [p, o] of [[t.a, t.b], [t.b, t.a]] as const) { const view = (q: Player) => ({ gold: t.offer[q.id].gold, items: t.offer[q.id].uids.map(([u, n]) => { const i = q.bag.find(x => x.uid === u); return i && { ...i, n }; }).filter(Boolean), locked: !!t.locked[q.id], ok: !!t.ok[q.id] }); p.send({ t: 'trade', with: o.name, me: view(p), you: view(o) }); } }
  cancelTrade(p: Player, why = '교환이 취소되었습니다') { const t = p.trade; if (!t) return; for (const q of [t.a, t.b]) { q.trade = null; q.send({ t: 'trade', end: true }); say(q, why); } }
  private tradeCmd(p: Player, m: Msg) {
    const t = p.trade; need(t, '교환 중이 아닙니다'); if (m.op === 'cancel') return this.cancelTrade(p); const o = t!.a === p ? t!.b : t!.a; if (!p.room || p.room !== o.room || p.dead || o.dead) return this.cancelTrade(p, '떨어져서 교환이 취소되었습니다'); const mine = t!.offer[p.id];
    switch (m.op) {
      case 'offer': { need(!t!.locked[p.id], '먼저 잠금을 풀어 주세요'); need(Array.isArray(m.items) && m.items.length <= 12, '한 번에 12가지까지입니다'); const gold = m.gold; need(typeof gold === 'number' && Number.isInteger(gold) && gold >= 0 && gold <= p.s.gold, '골드가 올바르지 않습니다'); const uids = (m.items as unknown[]).map(e => { need(Array.isArray(e), '형식이 올바르지 않습니다'); const [u, n] = e as [string, number]; const it = p.bag.find(i => i.uid === u); need(it && it.n >= count(n), '수량이 부족합니다'); need(!ITEM[it!.def].classId, '직업 전용 장비는 교환할 수 없습니다'); return [u, n] as [string, number]; }); need(new Set(uids.map(u => u[0])).size === uids.length, '같은 물건이 겹칩니다'); mine.uids = uids; mine.gold = gold as number; t!.locked = {}; t!.ok = {}; return this.tradeInfo(t!); }
      case 'lock': t!.locked[p.id] = m.on !== false; t!.ok = {}; return this.tradeInfo(t!);
      case 'ok': need(t!.locked[p.id] && t!.locked[o.id], '두 사람 모두 잠가야 합니다'); t!.ok[p.id] = true; if (!t!.ok[o.id]) return this.tradeInfo(t!); return this.settle(t!);
      default: need(false, '잘못된 요청입니다');
    }
  }
  private settle(t: Trade) {
    const { a, b } = t; const back = [a, b].map(p => ({ bag: structuredClone(p.bag), gold: p.s.gold }));
    try {
      const pull = (p: Player): ItemInst[] => { P.pay(p, t.offer[p.id].gold); return t.offer[p.id].uids.map(([u, n]) => P.detach(p.bag, u, n)); }; const ia = pull(a), ib = pull(b); for (const [p, items, g] of [[b, ia, t.offer[a.id].gold], [a, ib, t.offer[b.id].gold]] as const) { for (const i of items) need(P.give(p.bag, i), `${p.name}님의 가방이 가득 찼습니다`); p.s.gold += g; }
    } catch (e) { [a, b].forEach((p, i) => { p.bag = back[i].bag; p.s.gold = back[i].gold; p.dirty = true; }); this.cancelTrade(a, e instanceof P.Refuse ? e.message : '교환에 실패했습니다'); if (!(e instanceof P.Refuse)) throw e; return; }
    for (const p of [a, b]) { p.trade = null; p.dirty = true; P.bump(p, 'trades'); P.event(p, 'collect', '', 0); p.send({ t: 'trade', end: true, done: true }); say(p, '교환이 이루어졌습니다', 'good'); } void this.flush().catch(() => {});
  }

  /** 시험·개발 전용 (ARCADIA_DEV=1 이고 운영 환경이 아닐 때만 열린다) */
  private devCmd(p: Player, m: Msg) {
    if (typeof m.level === 'number') { p.s.level = Math.max(1, Math.min(200, m.level | 0)); p.s.exp = 0; P.setCounter(p, 'level', p.s.level); P.event(p, 'level', '', 0); }
    if (m.cls) P.setClass(p, key(m.cls), (m.stage as number) || 1); if (typeof m.gold === 'number') p.s.gold += m.gold; if (m.item) P.addItem(p, key(m.item), (m.n as number) || 1); if (m.map) this.world.enter(p, key(m.map)); if (m.portal) { const s = spawnPoint(p.room!.map, key(m.portal)); Object.assign(p.body, newBody(s.x, s.y)); p.warp++; }
    if (typeof m.x === 'number') { p.body.x = m.x; p.body.y = (m.y as number) ?? p.body.y; p.warp++; } P.refresh(p); p.hp = p.d.hp; P.autoBar(p);
  }
}
