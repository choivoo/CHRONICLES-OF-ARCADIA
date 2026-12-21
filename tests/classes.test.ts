import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { CLASSES } from '../shared/data/classes/index.ts';
import { QUESTS } from '../shared/data/quests.ts';
import { knownSkills } from '../shared/formulas.ts';
import { secretKey } from '../shared/rules.ts';
import * as P from '../server/progress.ts';
import type { ActiveSkill } from '../shared/types.ts';
import { doQuest, dummy, hero, mentor, near, run, world } from './sim.ts';
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1.8e12); }); afterEach(() => { vi.useRealTimers(); });
const part = (i: number) => CLASSES.filter((_, k) => Math.floor(k / 15) === i);

describe('기술 실행: 90개 직업의 모든 능동 기술', () => {
  for (let i = 0; i < 6; i++) it(`직업 ${i * 15 + 1}~${i * 15 + 15}`, () => {
    let n = 0; const bad: string[] = [];
    for (const c of part(i)) {
      const w = world(), p = hero(w, 'm004', { level: 200 }); P.setClass(p, c.id, 4); run(w, 99);
      for (const s of knownSkills(c, 4, 200).filter((s): s is ActiveSkill => s.type === 'active')) {
        const m = dummy(w, p); dummy(w, p, 100); p.pets = []; p.buffs.clear(); p.statuses.clear(); p.shield = 0; p.counter = null; p.form = null; p.cds = {}; p.hp = Math.round(p.d.hp / 2); p.body.vx = 0; p.body.face = 1; p.res.lock = 0; p.res.v = { balance: 0, heat: 0, rhythm: 0 }[c.resource as string] ?? 200; p.room!.zones = []; p.animUntil = 0;
        const x0 = p.body.x, hp0 = p.hp; w.cast(p, s.id); expect(p.cds[s.id], s.name).toBeGreaterThan(Date.now()); const cd = p.cds[s.id], tries = p.room!.fx.length; p.animUntil = 0; w.cast(p, s.id); expect([p.cds[s.id], p.room!.fx.length], `${s.name} 재사용 대기`).toEqual([cd, tries]);
        const buffed = p.buffs.size > 0 || p.shield > 0 || !!p.counter || !!p.form; const pets = p.pets.length, zones = p.room!.zones.length; run(w, 2600); const mobs = p.room!.mobs; const dealt = mobs.some(q => q.hp < q.max), healed = p.hp > hp0;
        const ok = s.kind === 'blink' ? Math.abs(p.body.x - x0) > 40 : s.kind === 'heal' ? healed : s.kind === 'buff' || s.kind === 'form' ? buffed : s.kind === 'shield' ? buffed : s.kind === 'counter' ? buffed : s.kind === 'summon' ? pets > 0 && dealt : dealt || (s.kind === 'trap' && zones > 0) || (s.kind === 'mark' && mobs.some(q => q.statuses.size)); if (!ok) bad.push(`${c.id}/${s.name}(${s.kind})`); void m;
        if (s.movement && ['dash', 'blink'].includes(s.kind) && Math.abs(p.body.x - x0) < 20) bad.push(`${c.id}/${s.name} 이동 안 함`); p.room!.mobs = []; p.body.x = x0; n++;
      }
    } expect(bad).toEqual([]); expect(n).toBeGreaterThan(100);
  }, 60000);
});
describe('전직 경로 360단계', () => {
  it('모든 직업이 의뢰를 받아 1차부터 4차까지 오른다', () => {
    let n = 0; for (const c of CLASSES) {
      const w = world(), p = hero(w); p.s.level = 10; if (c.hidden) { const first = CLASSES.find(x => !x.hidden)!; doQuest(w, p, QUESTS.find(q => q.rewards.advance && q.classId === first.id && q.stage === 1)!.id); p.s.counters[secretKey(c.secret!)] = c.secret!.count; for (const q of QUESTS.filter(q => q.classId === c.id && q.cat === '비전' && !q.rewards.advance)) if (!p.s.done[q.id]) doQuest(w, p, q.id); expect(p.s.unlocked, c.id).toContain(c.id); }
      for (let st = 1; st <= 4; st++) { const qs = QUESTS.filter(q => q.rewards.advance && q.classId === c.id && q.stage === st); expect(qs.length, c.id + st).toBe(1); const need = c.stages[st - 1].level; if (p.s.level < need) { p.s.level = need - 1; near(w, p, mentor); expect(() => P.accept(p, qs[0].id)).toThrow(/레벨/); } for (const q of qs[0].prereq) if (!(q in p.s.done)) doQuest(w, p, q); doQuest(w, p, qs[0].id); expect([p.s.cls, p.s.stage]).toEqual([c.id, st]); expect(knownSkills(c, st, 200).length).toBeGreaterThan(knownSkills(c, st - 1, 200).length); n++; }
    } expect(n).toBe(360);
  }, 60000);
  it('비전 직업은 조건을 채우기 전에는 열리지 않고, 다른 직업의 전직은 거부된다', () => {
    const w = world(), p = hero(w, 'm004', { level: 200 }); for (const c of CLASSES.filter(c => c.hidden)) { expect(p.s.unlocked).not.toContain(c.id); near(w, p, mentor); expect(() => P.accept(p, QUESTS.find(q => q.rewards.advance && q.classId === c.id && q.stage === 1)!.id)).toThrow(); expect(() => P.switchClass(p, c.id)).toThrow(); }
    P.setClass(p, CLASSES[0].id, 1); expect(() => P.accept(p, QUESTS.find(q => q.rewards.advance && q.classId === CLASSES[1].id && q.stage === 2)!.id)).toThrow();
  });
  it('쓸 수 없는 기술·다른 직업 기술·배우지 않은 기술은 서버가 거부한다', () => { const w = world(), p = hero(w, 'm004', { level: 10 }); P.setClass(p, CLASSES[0].id, 1); const other = CLASSES[1].skills.find(s => s.type === 'active')!, late = CLASSES[0].skills.find(s => s.type === 'active' && s.stage === 4)!; expect(() => w.cast(p, other.id)).toThrow(); expect(() => w.cast(p, late.id)).toThrow(); });
});
