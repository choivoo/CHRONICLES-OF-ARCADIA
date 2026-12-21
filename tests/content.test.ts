import { groundTop, newBody } from '../shared/physics.ts';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { QUEST, QUESTS } from '../shared/data/quests.ts';
import { MAP, MAPS, reachable, surfaces } from '../shared/data/maps.ts';
import { BOSSES } from '../shared/data/monsters.ts';
import { CLASSES } from '../shared/data/classes/index.ts';
import { EQUIPS, ITEM, RECIPES } from '../shared/data/items.ts';
import { NPCS } from '../shared/data/world.ts';
import { BAG_SIZE, canEquip, derive, enhanceInfo } from '../shared/formulas.ts';
import { ACHIEVEMENTS } from '../shared/achievements.ts';
import { josa } from '../shared/ko.ts';
import * as P from '../server/progress.ts';
import { doQuest, hero, near, run, world } from './sim.ts';
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1.8e12); }); afterEach(() => { vi.useRealTimers(); });
const smith = NPCS.find(n => n.role === '대장장이')!.id, shop = NPCS.find(n => n.role === '상인')!.id, keeper = NPCS.find(n => n.role === '창고지기')!.id;

describe('의뢰', () => {
  it('본편 24장 72개를 처음부터 끝까지 마칠 수 있다', () => { const w = world(), p = hero(w); const l = QUESTS.filter(q => q.cat === '본편'); expect(l.length).toBe(72); for (const q of l) { p.bag = []; doQuest(w, p, q.id); expect(q.id in p.s.done).toBe(true); } expect(p.s.counters.mainstory).toBe(24); });
  it('전직·비전·길드를 뺀 모든 의뢰가 선행 순서대로 완료되고 보상이 들어온다', () => {
    const w = world(), p = hero(w); let left = QUESTS.filter(q => !q.rewards.advance && !q.guild && q.cat !== '비전' && !q.classId), n = 0; p.s.level = 200; P.setClass(p, CLASSES[0].id, 4);
    while (left.length) { const go = left.filter(q => q.prereq.every(r => r in p.s.done)); if (!go.length) break; for (const q of go) { p.bag = []; const g = p.s.gold; doQuest(w, p, q.id); expect(p.s.gold, q.id).toBeGreaterThanOrEqual(g + q.rewards.gold); for (const [d, k] of q.rewards.items ?? []) expect(P.has(p.bag, d), q.id).toBeGreaterThanOrEqual(k); n++; } left = left.filter(q => !go.includes(q)); }
    expect(left.map(q => q.id)).toEqual([]); expect(n).toBeGreaterThan(280);
  });
  it('목표를 채우지 않으면 완료할 수 없고 반복 완료도 막힌다', () => { const w = world(), p = hero(w); const q = QUESTS.find(q => q.cat === '본편')!; near(w, p, q.giver); P.accept(p, q.id); p.s.quests[q.id].n = q.objectives.map(() => 0); if (q.objectives.some(o => o.type === 'kill' || o.type === 'talk')) expect(() => P.finish(p, q.id)).toThrow(); P.abandon(p, q.id); doQuest(w, p, q.id); expect(() => P.accept(p, q.id)).toThrow(/마친/); });
});
describe('지도', () => {
  it('시작 마을에서 120곳 모두 포털로 이어지고, 각 지도의 포털·주민·출현지가 걸어서 닿는다', () => {
    const seen = new Set(['m004']), q = ['m004']; while (q.length) for (const p of MAP[q.pop()!].portals) { expect(MAP[p.to].portals.some(x => x.id === p.toPortal), p.id).toBe(true); if (!seen.has(p.to)) { seen.add(p.to); q.push(p.to); } } expect(seen.size).toBe(120);
    for (const m of MAPS) { const s = surfaces(m), at = (c: number, r: number) => s.findIndex(f => f.r === r && c >= f.c && c < f.c + f.w), ok = reachable(m, Math.max(0, at(m.portals[0].c, m.portals[0].r))); for (const x of [...m.portals, ...m.npcs, ...m.spawns]) expect(ok.has(at(x.c, x.r)), `${m.id} ${x.c},${x.r}`).toBe(true); }
  });
  it('120곳에 들어가 서버를 돌려도 오류가 없고 땅 위에 선다', () => { for (const m of MAPS) { const w = world(), p = hero(w, m.id, { level: 200 }); run(w, 1500); expect(p.room?.map.id).toBe(m.id); expect(p.dead).toBe(false); expect(p.body.ground, m.id).toBe(true); expect(JSON.stringify(w.snapshot(p)).length).toBeLessThan(12000); } }, 60000);
  it('우두머리 60종이 저마다의 공격을 하고, 쓰러지면 보상과 기록이 남는다', () => {
    for (const b of BOSSES) { const w = world(), p = hero(w, b.map, { level: 200 }); const m = p.room!.mobs.find(x => x.boss?.id === b.id)!; expect(m, b.id).toBeTruthy(); const side = [-80, 80, -30, 0].find(d => Math.abs(groundTop(p.room!.map, Math.floor((m.x + d) / 32)) * 1 - m.y) < 40)!; p.body = { ...newBody(m.x + side, groundTop(p.room!.map, Math.floor((m.x + side) / 32))), ground: true }; p.invuln = 1e15; const seen = new Set<string>(); let k = 0; for (let t = 0; t < 400 && k < 2; t++) { p.hp = p.d.hp; run(w, 33); for (const f of p.room!.fx.splice(0) as any[]) if (['tele', 'guard', 'mshield', 'rage', 'dig'].includes(f.t)) { k++; seen.add(f.t); } if (p.room!.zones.length) k++; if (t % 40 === 39) w.hit(p, m, 0.01); } expect(k, b.id + ' 공격').toBeGreaterThan(0); m.shield = 0; m.guardUntil = 0; m.state = 'idle'; m.hp = 1; w.hit(p, m, 100); expect(p.s.bosses, b.id).toContain(b.id); }
  }, 60000);
});
describe('소지품·장비', () => {
  it('직업·등급·레벨에 맞지 않는 장비는 거부하고, 맞는 장비는 능력치를 올린다', () => { for (const c of CLASSES) { const own = EQUIPS.filter(e => e.slot === 'weapon' && !canEquip(c.id, 4, 200, e.id)); expect(own.length, c.id).toBeGreaterThan(0); expect(own.every(e => e.weapon === c.weapon && (!e.classId || e.classId === c.id)), c.id).toBe(true); const it = P.newInst(own.at(-1)!.id); const b = { cls: c.id, stage: 4, level: 200, ranks: {}, equip: {} }; expect(derive({ ...b, equip: { weapon: it } }).atk).toBeGreaterThan(derive(b).atk); expect(canEquip(c.id, 1, 10, own.sort((a, b) => b.level - a.level)[0].id)).toBeTruthy(); } });
  it('강화: 비용만 소모하고 실패해도 장비가 남는다', () => { const w = world(), p = hero(w, 'm001', { gold: 1e8, level: 200 }); near(w, p, smith); ACHIEVEMENTS.forEach(a => p.s.ach.push(a.id)); const it = P.newInst(EQUIPS[0].id); p.bag.push(it); P.addItem(p, 'dust', 9999); P.addItem(p, 'essence', 999); for (let i = 0; i < 15; i++) { const c = enhanceInfo(i, ITEM[it.def].level), g = p.s.gold; if (c.rate < 1) { expect(P.bagOps.enhance(p, it.uid, 0.9999)).toBe(false); expect(it.plus).toBe(i); } expect(P.bagOps.enhance(p, it.uid, 0)).toBe(true); expect(it.plus).toBe(i + 1); expect(p.s.gold).toBe(g - c.gold * (c.rate < 1 ? 2 : 1)); } expect(() => P.bagOps.enhance(p, it.uid, 0)).toThrow(); });
  it('제작법 전부가 재료를 정확히 소모하고 결과물을 준다', () => { const w = world(), p = hero(w, 'm001', { gold: 1e9, level: 200 }); near(w, p, smith); for (const r of RECIPES) { p.bag = []; expect(() => P.bagOps.craft(p, r.id)).toThrow(); r.mats.forEach(([d, n]) => P.addItem(p, d, n)); P.bagOps.craft(p, r.id); expect(P.has(p.bag, r.result), r.id).toBe(r.count); expect(p.bag.every(i => i.def === r.result)).toBe(true); } });
  it('음수·소수·과다 수량으로 사고팔거나 보관할 수 없고, 가득 찬 가방은 돈을 쓰지 않는다', () => {
    const w = world(), p = hero(w, 'm001', { gold: 1e6 }); near(w, p, shop); const pot = Object.values(ITEM).find(i => i.type === 'use' && i.source === 'shop' && i.level <= 1)!; for (const n of [-1, 0, 1.5, NaN, Infinity, 1e6]) expect(() => P.bagOps.buy(p, pot.id, n)).toThrow(); expect(p.s.gold).toBe(1e6); P.bagOps.buy(p, pot.id, 10); const it = p.bag[0]; for (const n of [-1, 0.5, 11]) expect(() => P.bagOps.sell(p, it.uid, n)).toThrow(); expect(p.bag[0].n).toBe(10);
    near(w, p, keeper); P.bagOps.store(p, it.uid, 4, false); expect([P.has(p.bag, pot.id), P.has(p.storage, pot.id)]).toEqual([6, 4]); near(w, p, shop); p.bag = Array.from({ length: BAG_SIZE }, () => P.newInst(EQUIPS[0].id)); const g = p.s.gold; expect(() => P.bagOps.buy(p, pot.id, 1)).toThrow(/가득/); expect(p.s.gold).toBe(g); expect(() => { w.enter(p, 'm003'); P.bagOps.buy(p, pot.id, 1); }).toThrow();
  });
});
it('조사는 받침에 맞게 고른다', () => { expect(['검을(를)', '도끼을(를)', '하랑(으)로', '들(으)로', '서버이(가)', '「별」을(를)', '나와(과)', '검와(과)'].map(josa)).toEqual(['검을', '도끼를', '하랑으로', '들로', '서버가', '「별」을', '나와', '검과']); });
