import { World } from '../server/world.ts';
import * as P from '../server/progress.ts';
import type { CharState, Mob, Player } from '../server/model.ts';
import { CLASS } from '../shared/data/classes/index.ts';
import { MAP } from '../shared/data/maps.ts';
import { NPC, NPCS } from '../shared/data/world.ts';
import { QUEST } from '../shared/data/quests.ts';
import { newBody } from '../shared/physics.ts';
import { newRes } from '../shared/resource.ts';
import { vi } from 'vitest';
/** 네트워크 없이 서버의 World 와 규칙을 그대로 돌리는 시험대. 시간은 가짜 시계로 흐른다 */
export const world = () => new World(); let n = 0;
export function hero(w: World, map = 'm004', st: Partial<CharState> = {}) {
  const out: any[] = []; const s = Object.assign(P.newState(), st);
  const p = { id: 'p' + ++n, account: 'a', name: '시험' + n, s, bag: [], storage: [], equip: {}, send: (m: unknown) => out.push(m), online: true, lastSeen: Date.now(), room: null, body: newBody(0, 0), queue: [], ack: 0, budget: 6, idleTicks: 0, warp: 0, hp: 1e9, res: newRes(CLASS[s.cls].resource), cds: {}, basicAt: 0, buffs: new Map(), shield: 0, shieldUntil: 0, statuses: new Map(), dead: false, invuln: 0, combatAt: 0, stillAt: 0, reviveCd: 0, counter: null, form: null, pets: [], noHit: 0, anim: 'idle', animUntil: 0, trade: null, party: null, invites: new Map(), hard: false, dirty: true, look: '', chatAt: [], saveDirty: false, sent: {}, known: new Map(), useAt: 0 } as unknown as Player;
  P.refresh(p); w.chars.set(p.id, p); w.enter(p, map); return Object.assign(p, { out });
}
export const run = (w: World, ms: number) => { for (let t = 0; t < ms; t += 33) { vi.advanceTimersByTime(33); w.step(); } };
export function near(w: World, p: Player, npc: string) { const d = NPC[npc]; if (p.room?.map.id !== d.map) w.enter(p, d.map); const at = MAP[d.map].npcs.find(x => x.id === npc)!; p.body = { ...newBody(at.c * 32 + 16, at.r * 32), ground: true }; }
export const mentor = NPCS.find(x => x.role === '스승')!.id;
export function dummy(w: World, p: Player, dx = 60, hp = 1e12): Mob { const r = p.room!; r.mobs = r.mobs.filter(m => m.hp >= 1e11); const base = w.spawn(r, { ...Object.values(MONS)[0], atk: 0, def: 0, speed: 0 }, p.body.x + dx, p.body.y); base.hp = base.max = hp; base.minX = base.maxX = base.x; return base; }
import { MONSTER as MONS } from '../shared/data/monsters.ts';
/** 의뢰 목표를 서버가 실제로 내보내는 것과 같은 사건으로 채운다 */
export function fulfil(p: Player, id: string) {
  for (const o of QUEST[id].objectives) {
    if (o.type === 'collect') { p.bag = p.bag.filter(i => i.def !== o.target); P.addItem(p, o.target, o.count); }
    else if (o.type === 'level') { p.s.level = Math.max(p.s.level, o.count); P.event(p, 'level', '', 0); }
    else if (o.type === 'secret') { if (!p.s.secrets.includes(o.target)) p.s.secrets.push(o.target); P.event(p, 'secret', o.target, 1); }
    else if (o.type === 'region') { const t = +o.target; const pre = Array.from({ length: 10 }, (_, i) => 'm' + String((t - 1) * 10 + i + 1).padStart(3, '0')); for (const m of pre) { if (!p.s.visited.includes(m)) p.s.visited.push(m); if (MAP[m].secret && !p.s.secrets.includes(m)) p.s.secrets.push(m); for (const b of MAP[m].bosses) if (!p.s.bosses.includes(b)) p.s.bosses.push(b); } P.event(p, 'region', '', 0); }
    else P.event(p, o.type, o.target, o.count);
  }
}
export function doQuest(w: World, p: Player, id: string) {
  const q = QUEST[id]; const go = () => { if (q.rewards.advance) near(w, p, mentor); else if (q.giver) near(w, p, q.giver); };
  if (p.s.level < q.level) { p.s.level = q.level; P.refresh(p); } go(); P.accept(p, id); fulfil(p, id); go(); P.finish(p, id, q.choices?.[0].id);
}
