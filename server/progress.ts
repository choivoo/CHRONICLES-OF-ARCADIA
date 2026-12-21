import { randomUUID } from 'node:crypto';
import type { EquipSlot, ItemInst, QuestDef } from '../shared/types.ts';
import { CLASS, CLASSES, SKILL } from '../shared/data/classes/index.ts';
import { ITEM, RECIPE, SLOTS } from '../shared/data/items.ts';
import { MAP } from '../shared/data/maps.ts';
import { TERRITORIES } from '../shared/data/territories.ts';
import { NPC, NPCS } from '../shared/data/world.ts';
import { QUEST, questExp } from '../shared/data/quests.ts';
import { FACTIONS } from '../shared/data/lore.ts';
import { ACHIEVEMENTS } from '../shared/achievements.ts';
import { BAG_SIZE, MAX_LEVEL, MAX_PLUS, MAX_RANK, STORAGE_SIZE, canEquip, derive, enhanceInfo, expNeed, knownSkills } from '../shared/formulas.ts';
import { newRes } from '../shared/resource.ts';
import type { CharState, Guild, Player } from './model.ts';

export class Refuse extends Error {}
export function need(ok: unknown, msg: string): asserts ok { if (!ok) throw new Refuse(msg); }
/** 정수·범위 검증. 음수·소수·NaN 을 이용한 복제를 원천 차단한다 */
export const count = (n: unknown, max = 9999): number => { need(typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= max, '수량이 올바르지 않습니다'); return n as number; };

export const newInst = (def: string, n = 1): ItemInst => ({ uid: randomUUID(), def, n, plus: 0, dur: 100 });
export const newState = (): CharState => ({ level: 1, exp: 0, gold: 100, cls: 'novice', stage: 0, sp: 0, ranks: {}, map: 'm004', x: 0, y: 0, hp: 1e9, home: 'm001', quests: {}, done: {}, choices: {}, counters: {}, visited: [], secrets: [], bosses: [], rep: {}, unlocked: [], ach: [], friends: [], mastery: {}, guild: null, bar: [], stageOf: {} });
export const buildOf = (p: Player) => ({ cls: p.s.cls, stage: p.s.stage, level: p.s.level, ranks: p.s.ranks, equip: p.equip, mastery: p.s.mastery });
export function refresh(p: Player) { p.d = derive(buildOf(p)); p.hp = Math.min(p.hp, p.d.hp); p.dirty = true; }
export const say = (p: Player, text: string, kind = 'info') => p.send({ t: 'msg', text, kind });

// ── 소지품 ───────────────────────────────────────────────
export const stackable = (def: string) => ITEM[def]?.type !== 'equip';
export const has = (list: ItemInst[], def: string) => list.reduce((a, i) => a + (i.def === def ? i.n : 0), 0);
export const roomFor = (list: ItemInst[], def: string, cap = BAG_SIZE) => list.length < cap || (stackable(def) && list.some(i => i.def === def));
export function give(list: ItemInst[], it: ItemInst, cap = BAG_SIZE): boolean { if (stackable(it.def)) { const s = list.find(i => i.def === it.def); if (s) { s.n += it.n; return true; } } if (list.length >= cap) return false; list.push(it); return true; }
export function take(list: ItemInst[], def: string, n: number) { need(has(list, def) >= n, `${ITEM[def]?.name ?? '재료'}이(가) 부족합니다`); for (let i = list.length - 1; i >= 0 && n > 0; i--) if (list[i].def === def) { const k = Math.min(n, list[i].n); list[i].n -= k; n -= k; if (!list[i].n) list.splice(i, 1); } }
/** uid 로 n개를 떼어낸다. 일부만 떼면 새 uid 를 부여한다 */
export function detach(list: ItemInst[], uid: string, n: number): ItemInst { const i = list.findIndex(x => x.uid === uid); need(i >= 0, '물건을 찾을 수 없습니다'); const it = list[i]; need(it.n >= n, '수량이 부족합니다'); if (it.n === n) { list.splice(i, 1); return it; } it.n -= n; return { ...it, uid: randomUUID(), n }; }
export function addItem(p: Player, def: string, n = 1): boolean { if (stackable(def)) { if (!give(p.bag, newInst(def, n))) return false; } else for (let i = 0; i < n; i++) if (!give(p.bag, newInst(def))) return false; event(p, 'collect', def, 0); p.dirty = true; return true; }
export function pay(p: Player, g: number) { need(Number.isFinite(g) && g >= 0, '금액이 올바르지 않습니다'); need(p.s.gold >= g, '골드가 부족합니다'); p.s.gold -= g; p.dirty = true; }

export function nearNpc(p: Player, id: string) { const m = p.room?.map; const n = m?.npcs.find(x => x.id === id); need(n && NPC[id], '그런 주민은 이곳에 없습니다'); need(Math.abs(n!.c * 32 + 16 - p.body.x) < 130 && Math.abs(n!.r * 32 - p.body.y) < 130, '주민에게 더 가까이 가세요'); return NPC[id]; }
export const nearRole = (p: Player, roles: string[]) => { const n = p.room?.map.npcs.find(n => roles.includes(NPC[n.id].role) && Math.abs(n.c * 32 + 16 - p.body.x) < 130 && Math.abs(n.r * 32 - p.body.y) < 130); need(n, `${roles[0]} 곁에서만 할 수 있습니다`); return NPC[n!.id]; };

export const bagOps = {
  equip(p: Player, uid: string) {
    const it = p.bag.find(i => i.uid === uid); need(it, '물건을 찾을 수 없습니다'); const why = canEquip(p.s.cls, p.s.stage, p.s.level, it!.def); need(!why, why!);
    const slot = ITEM[it!.def].slot as EquipSlot; p.bag.splice(p.bag.indexOf(it!), 1); const old = p.equip[slot]; p.equip[slot] = it; if (old) p.bag.push(old); refresh(p);
  },
  unequip(p: Player, slot: EquipSlot) { need(SLOTS.includes(slot) && p.equip[slot], '장착한 장비가 없습니다'); need(p.bag.length < BAG_SIZE, '가방이 가득 찼습니다'); p.bag.push(p.equip[slot]!); delete p.equip[slot]; refresh(p); },
  buy(p: Player, def: string, n: number) { nearRole(p, ['상인', '떠돌이상인']); const d = ITEM[def]; need(d?.source === 'shop', '팔지 않는 물건입니다'); need(d.level <= p.s.level + 10, '아직 살 수 없는 물건입니다'); count(n, stackable(def) ? 999 : 1); need(roomFor(p.bag, def), '가방이 가득 찼습니다'); pay(p, d.price * n); addItem(p, def, n); },
  sell(p: Player, uid: string, n: number) { nearRole(p, ['상인', '떠돌이상인']); const it = detach(p.bag, uid, count(n)); p.s.gold += Math.max(1, Math.floor(ITEM[it.def].price * 0.25 * (1 + it.plus * 0.2))) * n; p.dirty = true; },
  store(p: Player, uid: string, n: number, out: boolean) { nearRole(p, ['창고지기']); count(n); const [from, to, cap] = out ? [p.storage, p.bag, BAG_SIZE] as const : [p.bag, p.storage, STORAGE_SIZE] as const; const src = from.find(i => i.uid === uid); need(src, '물건을 찾을 수 없습니다'); need(roomFor(to, src!.def, cap), '자리가 없습니다'); give(to, detach(from, uid, n), cap); p.dirty = true; },
  dismantle(p: Player, uid: string) { const it = p.bag.find(i => i.uid === uid); need(it && ITEM[it.def].type === 'equip', '분해할 수 없습니다'); need(p.bag.length < BAG_SIZE || has(p.bag, 'dust'), '가방이 가득 찼습니다'); const d = ITEM[it!.def]; detach(p.bag, uid, 1); addItem(p, 'dust', 1 + Math.floor(d.level / 20) + d.rarity * 2 + it!.plus); if (d.rarity >= 2) addItem(p, 'essence', d.rarity - 1); event(p, 'dismantle', '', 1); },
  craft(p: Player, id: string) { nearRole(p, ['대장장이']); const r = RECIPE[id]; need(r, '없는 제작법입니다'); need(p.s.level >= r.level, `레벨 ${r.level}부터 제작할 수 있습니다`); need(r.mats.every(([m, n]) => has(p.bag, m) >= n), '재료가 부족합니다'); need(roomFor(p.bag, r.result), '가방이 가득 찼습니다'); pay(p, r.gold); r.mats.forEach(([m, n]) => take(p.bag, m, n)); addItem(p, r.result, r.count); bump(p, 'crafts'); event(p, 'craft', r.result, 1); say(p, `${ITEM[r.result].name} 제작 완료`, 'good'); },
  enhance(p: Player, uid: string, roll = Math.random()) {
    nearRole(p, ['대장장이']); const it = p.bag.find(i => i.uid === uid) ?? Object.values(p.equip).find(i => i?.uid === uid); need(it && ITEM[it.def].type === 'equip', '강화할 수 없습니다'); need(it!.plus < MAX_PLUS, '더 강화할 수 없습니다');
    const c = enhanceInfo(it!.plus, ITEM[it!.def].level); need(has(p.bag, 'dust') >= c.dust, `강화 가루가 ${c.dust}개 필요합니다`); need(!c.essence || has(p.bag, 'essence') >= c.essence, `마력 정수가 ${c.essence}개 필요합니다`); pay(p, c.gold); take(p.bag, 'dust', c.dust); if (c.essence) take(p.bag, 'essence', c.essence);
    const ok = roll < c.rate; if (ok) it!.plus++; bump(p, 'enhance'); event(p, 'enhance', '', 1); refresh(p); say(p, ok ? `강화 성공! +${it!.plus}` : '강화에 실패했습니다. 장비는 그대로입니다.', ok ? 'good' : 'bad'); return ok;
  },
  repair(p: Player) { nearRole(p, ['대장장이']); const all = [...Object.values(p.equip), ...p.bag].filter((i): i is ItemInst => !!i && ITEM[i.def].type === 'equip' && i.dur < 100); const g = Math.ceil(all.reduce((a, i) => a + (100 - i.dur) * (0.5 + ITEM[i.def].level * 0.12), 0)); need(all.length, '수리할 장비가 없습니다'); pay(p, g); all.forEach(i => i.dur = 100); refresh(p); say(p, `${g}골드로 모두 수리했습니다`, 'good'); },
};

// ── 성장 ─────────────────────────────────────────────────
export function gainExp(p: Player, n: number) {
  if (n <= 0) return; p.s.mastery[p.s.cls] = (p.s.mastery[p.s.cls] ?? 0) + Math.ceil(n / (20 + p.s.level * 4)); if (p.s.level >= MAX_LEVEL) return; p.s.exp += Math.round(n); let up = false;
  while (p.s.level < MAX_LEVEL && p.s.exp >= expNeed(p.s.level)) { p.s.exp -= expNeed(p.s.level); p.s.level++; p.s.sp++; up = true; }
  if (p.s.level >= MAX_LEVEL) p.s.exp = 0; if (up) { refresh(p); p.hp = p.d.hp; p.room?.fx.push({ t: 'levelup', id: p.id, level: p.s.level }); event(p, 'level', '', 0); setCounter(p, 'level', p.s.level); setCounter(p, 'classlevel.' + p.s.cls, p.s.level); autoBar(p); } p.dirty = true;
}
export function rankUp(p: Player, id: string) { const k = SKILL[id]; need(k && k.classId === p.s.cls && k.stage <= p.s.stage && k.unlock <= p.s.level, '아직 익히지 못한 기술입니다'); const r = p.s.ranks[id] ?? 1; need(r < MAX_RANK, '이미 최고 숙련입니다'); need(p.s.sp > 0, '기술 점수가 부족합니다'); p.s.sp--; p.s.ranks[id] = r + 1; refresh(p); }
export function autoBar(p: Player) { const act = knownSkills(CLASS[p.s.cls], p.s.stage, p.s.level).filter(s => s.type === 'active').map(s => s.id); p.s.bar = p.s.bar.filter(b => act.includes(b)); for (const a of act) if (p.s.bar.length < 8 && !p.s.bar.includes(a)) p.s.bar.push(a); }
export function setClass(p: Player, cls: string, stage: number) {
  const back = Object.keys(p.s.ranks).reduce((a, k) => a + (p.s.ranks[k] - 1), 0); if (p.s.cls !== cls) { p.s.sp += back; p.s.ranks = {}; p.s.bar = []; p.pets = []; p.form = null; p.counter = null; p.cds = {}; }
  p.s.cls = cls; p.s.stage = stage; p.s.stageOf[cls] = stage; p.res = newRes(CLASS[cls].resource);
  for (const s of SLOTS) { const it = p.equip[s]; if (it && canEquip(cls, stage, p.s.level, it.def)) { delete p.equip[s]; p.bag.push(it); } } // 가방이 넘쳐도 잃지 않도록 그대로 넣는다
  autoBar(p); refresh(p); p.hp = p.d.hp; setCounter(p, 'classlevel.' + cls, p.s.level); p.room?.fx.push({ t: 'advance', id: p.id, name: CLASS[cls].stages[stage - 1]?.name ?? CLASS[cls].name });
}
/** 이미 해금한 비전 직업(또는 원래 직업)으로 전환 */
export function switchClass(p: Player, cls: string) { nearRole(p, ['스승']); const c = CLASS[cls]; need(c && cls !== p.s.cls && cls !== 'novice', '전환할 수 없는 직업입니다'); need(p.s.stageOf[cls], '이 직업의 입문 시험을 먼저 마쳐야 합니다'); pay(p, 1000 + p.s.level * 100); setClass(p, cls, p.s.stageOf[cls]); }

// ── 기록·업적·비전 해금 ─────────────────────────────────
export function bump(p: Player, key: string, n = 1) { p.s.counters[key] = (p.s.counters[key] ?? 0) + n; after(p, key); }
export function setCounter(p: Player, key: string, v: number) { if ((p.s.counters[key] ?? 0) < v) { p.s.counters[key] = v; after(p, key); } }
function after(p: Player, key: string) {
  for (const a of ACHIEVEMENTS) if (a.key === key && !p.s.ach.includes(a.id) && p.s.counters[key] >= a.n) { p.s.ach.push(a.id); p.s.gold += a.gold; p.send({ t: 'ach', name: a.name, desc: a.desc, gold: a.gold }); }
  for (const c of CLASSES) if (c.secret && secretKey(c.secret) === key) checkSecret(p, c.id);
}
export const secretKey = (s: { type: string; target: string }) => s.target ? `${s.type}.${s.target}` : s.type;
export const secretMet = (p: Pick<Player, 's'>, cls: string) => { const s = CLASS[cls].secret; return !!s && (p.s.counters[secretKey(s)] ?? 0) >= s.count; };
function checkSecret(p: Player, cls: string) { const id = `found.${cls}`; if (p.s.counters[id] || !secretMet(p, cls)) return; p.s.counters[id] = 1; p.dirty = true; p.send({ t: 'secret', cls, text: CLASS[cls].secret!.hint }); }

// ── 의뢰 ─────────────────────────────────────────────────
const KST = 9 * 3600e3; export const period = (r: 'daily' | 'weekly', now = Date.now()) => { const d = Math.floor((now + KST) / 864e5); return r === 'daily' ? d : Math.floor((d + 3) / 7); };
export const isDone = (p: Pick<Player, 's'>, q: QuestDef) => q.repeat ? p.s.done[q.id] === period(q.repeat) : q.id in p.s.done;
export function whyNot(p: Pick<Player, 's'>, q: QuestDef): string | null {
  if (q.guild) return '길드 창에서 받는 의뢰입니다'; if (p.s.quests[q.id]) return '이미 진행 중입니다'; if (isDone(p, q)) return '이미 마친 의뢰입니다'; if (p.s.level < q.level) return `레벨 ${q.level}부터 받을 수 있습니다`; if (q.prereq.some(r => !(r in p.s.done))) return '앞선 의뢰를 먼저 마쳐야 합니다';
  if (q.cat === '비전' && !secretMet(p, q.classId!)) return '아직 드러나지 않은 이야기입니다'; if (q.rewards.advance) {
    if (q.stage === 1) { if (CLASS[q.classId!].hidden ? !p.s.unlocked.includes(q.classId!) : p.s.cls !== 'novice') return '지금은 선택할 수 없는 길입니다'; if (p.s.stageOf[q.classId!]) return '이미 익힌 직업입니다'; }
    else if (p.s.cls !== q.classId || p.s.stage !== q.stage! - 1) return '지금 직업의 다음 전직이 아닙니다';
  } return null;
}
export function accept(p: Player, id: string) {
  const q = QUEST[id]; need(q, '없는 의뢰입니다'); const why = whyNot(p, q); need(!why, why!); if (q.rewards.advance) nearRole(p, ['스승']); else if (q.giver) nearNpc(p, q.giver);
  need(Object.keys(p.s.quests).length < 40, '의뢰는 40개까지 동시에 진행할 수 있습니다'); p.s.quests[id] = { n: q.objectives.map(() => 0) }; sync(p, id); p.dirty = true;
}
/** 누적이 아니라 현재 상태로 판정하는 목표를 갱신 */
function sync(p: Player, id: string) { const q = QUEST[id], g = p.s.quests[id]; q.objectives.forEach((o, i) => { if (o.type === 'collect') g.n[i] = Math.min(o.count, has(p.bag, o.target)); if (o.type === 'level') g.n[i] = Math.min(o.count, p.s.level); if (o.type === 'visit' && p.room?.map.id === o.target) g.n[i] = 1; if (o.type === 'secret' && p.s.secrets.includes(o.target)) g.n[i] = 1; if (o.type === 'region') g.n[i] = Math.min(o.count, regionPct(p, +o.target)); }); }
export function regionPct(p: Pick<Player, 's'>, t: number) { const pre = (id: string) => Math.floor((+id.slice(1) - 1) / 10) + 1 === t; const maps = p.s.visited.filter(pre).length, sec = p.s.secrets.filter(pre).length, bs = p.s.bosses.filter(b => +b.slice(1, 3) === t).length; return Math.round(maps * 6 + sec * 10 + bs * 6); }
let guildOf: (id: string | null) => Guild | undefined = () => undefined; let guildDirty = (_g: Guild) => {}; export const bindGuild = (f: typeof guildOf, d: typeof guildDirty) => { guildOf = f; guildDirty = d; };
export function event(p: Player, type: string, target: string, n: number) {
  for (const [id, g] of Object.entries(p.s.quests)) { const q = QUEST[id]; if (!q) { delete p.s.quests[id]; continue; } const was = complete(q, g.n); q.objectives.forEach((o, i) => { if (o.type === type && (!o.target || o.target === target) && n) g.n[i] = Math.min(o.count, g.n[i] + n); }); sync(p, id); if (!was && complete(q, g.n)) p.send({ t: 'qready', id, title: q.title }); }
  const g = guildOf(p.s.guild); if (g && n) for (const [id, pr] of Object.entries(g.s.quests)) QUEST[id]?.objectives.forEach((o, i) => { if (o.type === type && (!o.target || o.target === target)) { pr.n[i] = Math.min(o.count, pr.n[i] + n); guildDirty(g); } });
  p.dirty = true;
}
export const complete = (q: QuestDef, n: number[]) => q.objectives.every((o, i) => n[i] >= o.count);
export function finish(p: Player, id: string, choice?: string) {
  const q = QUEST[id], g = p.s.quests[id]; need(q && g, '진행 중인 의뢰가 아닙니다'); sync(p, id); need(complete(q, g.n), '아직 목표를 마치지 못했습니다'); const ch = q.choices?.find(c => c.id === choice); need(!q.choices || ch, '선택이 필요합니다');
  if (q.rewards.advance) need(q.stage === 1 ? CLASS[q.classId!].hidden || p.s.cls === 'novice' : p.s.cls === q.classId && p.s.stage === q.stage! - 1, '지금 직업으로는 완료할 수 없습니다');
  const items = q.rewards.items ?? []; const free = BAG_SIZE - p.bag.length + q.objectives.filter(o => o.type === 'collect' && has(p.bag, o.target) === o.count).length; need(items.filter(([d]) => !stackable(d) || !has(p.bag, d)).length <= free, '보상을 받을 가방 자리가 부족합니다');
  q.objectives.forEach(o => { if (o.type === 'collect') take(p.bag, o.target, o.count); }); delete p.s.quests[id]; p.s.done[id] = q.repeat ? period(q.repeat) : 1; p.s.gold += q.rewards.gold; p.s.sp += q.rewards.sp ?? 0;
  for (const [f, v] of [...(q.rewards.rep ?? []), ...(ch?.rep ?? [])]) { p.s.rep[f] = (p.s.rep[f] ?? 0) + v; const rel = FACTIONS.find(x => x.id === f)?.relations ?? {}; for (const [o, r] of Object.entries(rel)) if (r <= -50) p.s.rep[o] = Math.max(-500, (p.s.rep[o] ?? 0) - Math.round(v * 0.2)); }
  if (ch) p.s.choices[id] = ch.id; if (q.rewards.unlock && !p.s.unlocked.includes(q.rewards.unlock)) { p.s.unlocked.push(q.rewards.unlock); p.send({ t: 'unlock', cls: q.rewards.unlock }); }
  items.forEach(([d, n]) => addItem(p, d, n)); if (q.rewards.advance) setClass(p, q.classId!, q.stage!); gainExp(p, questExp(q, p.s.level)); bump(p, 'quests'); if (q.cat === '지역') bump(p, 'quests.side'); if (q.cat === '본편' && id.endsWith('_3')) setCounter(p, 'mainstory', +id.split('_')[1]); p.send({ t: 'qdone', id, reply: ch?.reply }); p.dirty = true;
}
export function abandon(p: Player, id: string) { need(p.s.quests[id], '진행 중인 의뢰가 아닙니다'); delete p.s.quests[id]; p.dirty = true; }
export function visit(p: Player, map: string) { if (!p.s.visited.includes(map)) { p.s.visited.push(map); setCounter(p, 'maps', p.s.visited.length); checkRegions(p); } setCounter(p, 'visit.' + map, 1); const d = `day.${period('daily')}.`; for (const k of Object.keys(p.s.counters)) if (k.startsWith('day.') && !k.startsWith(d)) delete p.s.counters[k]; if (!p.s.counters[d + map]) { p.s.counters[d + map] = 1; event(p, 'map', map, 1); } event(p, 'visit', map, 1); if (MAP[map].cat === 'town') p.s.home = map; }
export function checkRegions(p: Player) { const n = TERRITORIES.filter(t => regionPct(p, t.no) >= 100).length; if (n) setCounter(p, 'regions', n); event(p, 'region', '', 0); }
export { NPCS };
