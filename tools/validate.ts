/** 콘텐츠 검증기: 데이터가 "숫자만 채운 빈 껍데기"가 아닌지 확인한다. 실패하면 종료 코드 1 */
import { writeFileSync, mkdirSync } from 'node:fs';
import type { ActiveSkill } from '../shared/types.ts';
import { CLASSES, SKILL, SKILLS } from '../shared/data/classes/index.ts';
import { TRAITS } from '../shared/data/skillkit.ts';
import { BOSSES, BOSS, MONSTER, MONSTERS } from '../shared/data/monsters.ts';
import { EDGES, MAP, MAPS, reachable, surfaces } from '../shared/data/maps.ts';
import { EQUIPS, GOODS, ITEM, ITEMS, RECIPES } from '../shared/data/items.ts';
import { QUEST, QUESTS } from '../shared/data/quests.ts';
import { NPC, NPCS } from '../shared/data/world.ts';
import { FACTION, FACTIONS } from '../shared/data/lore.ts';
import { TERRITORIES } from '../shared/data/territories.ts';
import { stepBody, newBody, IN, floorBelow } from '../shared/physics.ts';
import { expNeed } from '../shared/formulas.ts';

export function validate() {
  const err: string[] = [], warn: string[] = []; const ok = (c: unknown, m: string) => { if (!c) err.push(m); };
  const uniq = (n: string, a: string[]) => { const s = new Set<string>(); for (const x of a) { if (s.has(x)) err.push(`${n} 중복: ${x}`); s.add(x); } };
  // 직업·전직·기술
  ok(CLASSES.length === 90, `직업 수 ${CLASSES.length}`); ok(CLASSES.filter(c => c.hidden).length === 30, '비전 직업 30개가 아님'); uniq('직업 id', CLASSES.map(c => c.id)); uniq('직업명', CLASSES.map(c => c.name)); uniq('전직명', CLASSES.flatMap(c => c.stages.map(s => s.name))); uniq('기술 id', SKILLS.map(s => s.id)); uniq('기술명', SKILLS.map(s => s.name));
  const sig = new Map<string, string>();
  for (const c of CLASSES) {
    ok(c.stages.length === 4, `${c.name} 전직 단계`); ok(c.lore.length > 5, `${c.name} 설정 없음`); const act = c.skills.filter(s => s.type === 'active') as ActiveSkill[], pas = c.skills.filter(s => s.type === 'passive'); ok(c.skills.length >= 10, `${c.name} 기술 ${c.skills.length}개`); ok(pas.length >= 2, `${c.name} 패시브 부족`); ok(act.some(s => s.ultimate), `${c.name} 궁극기 없음`); ok(act.some(s => s.movement), `${c.name} 이동 기술 없음`);
    const kinds = new Set(act.map(s => s.kind)); ok(kinds.size >= 5, `${c.name} 기술 방식이 ${kinds.size}가지뿐`); uniq(`${c.name} 기술 구성`, c.skills.map(s => s.fingerprint));
    for (const s of c.stages) { ok(QUEST[s.quest]?.rewards.advance === c.id, `${s.name} 전직 의뢰 없음`); ok(s.skills.length >= 2 && s.skills.every(k => SKILL[k]?.stage === s.stage), `${s.name} 기술 참조`); for (const k of s.skills) ok(SKILL[k].unlock >= s.level, `${s.name} 기술 해금 레벨`); }
    for (const p of pas) ok(p.type === 'passive' && TRAITS[p.trait], `${p.name} 특성`); const f = c.skills.map(s => s.fingerprint).sort().join('|'); ok(!sig.has(f), `${c.name}와 ${sig.get(f)}의 기술 구성이 같음`); sig.set(f, c.name);
    if (c.hidden) { ok(c.secret && c.secret.hint, `${c.name} 발견 조건 없음`); for (const i of [1, 2, 3]) ok(QUEST[`hid_${c.id}_${i}`], `${c.name} 비전 의뢰 ${i}`); ok(ITEM[`cl_${c.id}_1`], `${c.name} 전용 장비`); if (c.secret?.type === 'visit') ok(MAP[c.secret.target], `${c.name} 조건 지도`); if (c.secret?.type === 'boss') ok(BOSS[c.secret.target], `${c.name} 조건 우두머리`); }
  }
  // 서로 다른 직업이 이름만 바꾼 복제품인지: 기술 지문의 자카드 유사도
  let near = 0, pair = ''; for (let i = 0; i < 90; i++) for (let j = i + 1; j < 90; j++) { const a = new Set(CLASSES[i].skills.map(s => s.fingerprint)), b = CLASSES[j].skills.map(s => s.fingerprint); const n = b.filter(x => a.has(x)).length, v = n / (a.size + b.length - n); if (v > near) { near = v; pair = `${CLASSES[i].name}·${CLASSES[j].name}`; } } ok(near < 0.5, `직업 유사도 과다 ${pair} ${near}`);
  // 지도
  ok(MAPS.length === 120, `지도 수 ${MAPS.length}`); uniq('지도명', MAPS.map(m => m.name)); uniq('지도 지형', MAPS.map(m => m.ground.join() + '/' + m.plats.map(p => `${p.c},${p.r},${p.w}`).join(';')));
  for (const m of MAPS) {
    ok(m.portals.length > 0, `${m.name} 포털 없음`); for (const p of m.portals) { const q = MAP[p.to]?.portals.find(q => q.id === p.toPortal); ok(q && q.to === m.id, `${m.name} 포털 ${p.id} 짝 없음`); ok(m.ground[p.c] === p.r, `${m.name} 포털 ${p.id} 가 지면 위가 아님`); }
    const s = surfaces(m), re = reachable(m); if (re.size !== s.length) err.push(`${m.name} 닿을 수 없는 발판 ${s.length - re.size}개`); for (const x of m.spawns) ok(MONSTER[x.mob], `${m.name} 몬스터 ${x.mob}`); for (const n of m.npcs) ok(NPC[n.id]?.map === m.id, `${m.name} 주민 ${n.id}`); for (const b of m.bosses) ok(BOSS[b]?.map === m.id, `${m.name} 우두머리 ${b}`); ok(m.spawns.length <= m.budget.mobs && m.props.length <= m.budget.props, `${m.name} 성능 예산 초과`); if (['field', 'dungeon'].includes(m.cat)) ok(m.spawns.length >= 8, `${m.name} 몬스터 부족`);
  }
  const seen = new Set([4]); const q = [4]; while (q.length) { const n = q.pop()!; for (const e of EDGES) for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) if (a === n && !seen.has(b)) { seen.add(b); q.push(b); } } ok(seen.size === 120, `시작 지점에서 갈 수 있는 지도 ${seen.size}`);
  // 몬스터·우두머리
  const PATTERNS = new Set(['slam', 'charge', 'shockwave', 'summon', 'leap', 'rain', 'field', 'barrage', 'pull', 'counter', 'beam', 'cage', 'teleport', 'ring', 'shield', 'enrage', 'burrow']); const placed = new Set(MAPS.flatMap(m => m.spawns.map(s => s.mob))); const lost = MONSTERS.filter(m => !m.elite && !placed.has(m.id)); if (lost.length) err.push(`어디에도 나오지 않는 몬스터: ${lost.map(m => m.name)}`); const lostE = MONSTERS.filter(m => m.elite && !placed.has(m.id)); if (lostE.length) warn.push(`배치되지 않은 정예 ${lostE.length}종`);
  uniq('우두머리 이름', BOSSES.map(b => b.name)); uniq('우두머리 패턴 구성', BOSSES.map(b => b.phases.join('/') + b.element + b.plan)); for (const b of BOSSES) { ok(b.phases.length >= 2, `${b.name} 국면 부족`); for (const p of b.phases.flat()) ok(PATTERNS.has(p), `${b.name} 패턴 ${p}`); ok(ITEMS.some(i => i.source === 'boss:' + b.id), `${b.name} 전리품 없음`); }
  // 물품·제작
  uniq('물품 id', ITEMS.map(i => i.id)); for (const r of RECIPES) { ok(ITEM[r.result], `${r.id} 결과물`); for (const [m] of r.mats) ok(ITEM[m], `${r.id} 재료 ${m}`); } for (const m of [...MONSTERS, ...BOSSES]) for (const d of m.drops) ok(ITEM[d], `${m.name} 전리품 ${d}`); for (const i of ITEMS) ok(i.price >= 0 && i.name && i.desc, `${i.id} 정보 누락`);
  // 의뢰
  uniq('의뢰 id', QUESTS.map(q => q.id)); for (const x of QUESTS) {
    ok(x.title && x.start.length && x.end.length && x.objectives.length, `${x.id} 내용 누락`); for (const p of x.prereq) ok(QUEST[p], `${x.id} 선행 ${p}`); if (x.giver) ok(NPC[x.giver], `${x.id} 의뢰인 ${x.giver}`); for (const [i] of x.rewards.items ?? []) ok(ITEM[i], `${x.id} 보상 ${i}`); for (const [f] of x.rewards.rep ?? []) ok(FACTION[f], `${x.id} 평판 ${f}`); for (const c of x.choices ?? []) for (const [f] of c.rep) ok(FACTION[f], `${x.id} 선택 평판 ${f}`);
    for (const o of x.objectives) { ok(o.count > 0 && !/undefined/.test(o.text), `${x.id} 목표 문구: ${o.text}`); if (o.type === 'kill') ok(placed.has(o.target), `${x.id} 배치되지 않은 대상 ${o.target}`); if (o.type === 'boss') ok(BOSS[o.target], `${x.id} 우두머리 ${o.target}`); if (['visit', 'secret', 'dungeon'].includes(o.type) && o.target) ok(MAP[o.target], `${x.id} 지도 ${o.target}`); if (o.type === 'collect') ok(ITEM[o.target], `${x.id} 물품 ${o.target}`); if (o.type === 'skill') ok(SKILL[o.target]?.type === 'active', `${x.id} 기술 ${o.target}`); }
  }
  const state = new Map<string, number>(); const cyc = (id: string): boolean => { if (state.get(id) === 1) return true; if (state.get(id) === 2) return false; state.set(id, 1); const r = QUEST[id].prereq.some(cyc); state.set(id, 2); return r; }; for (const x of QUESTS) ok(!cyc(x.id), `의뢰 순환 ${x.id}`);
  uniq('주민 id', NPCS.map(n => n.id)); ok(TERRITORIES.length === 12, '영토 12개');
  // 물리 검사: 모든 포털 앞에 서 있을 수 있는가
  for (const m of MAPS) for (const p of m.portals) { const b = newBody(p.c * 32 + 16, p.r * 32); for (let i = 0; i < 20; i++) stepBody(m, b, 0); ok(b.ground && Math.abs(b.y - p.r * 32) < 2, `${m.name} 포털 ${p.id} 에서 떨어짐`); }
  void IN; void floorBelow; for (let l = 1; l < 199; l++) ok(expNeed(l + 1) > expNeed(l), `경험치 곡선 ${l}`);
  const cat: Record<string, number> = {}; for (const x of QUESTS) cat[x.cat] = (cat[x.cat] ?? 0) + 1;
  const goal = { 직업: [CLASSES.length, 90], 전직단계: [CLASSES.reduce((a, c) => a + c.stages.length, 0), 360], 기술: [SKILLS.length, 900], 지도: [MAPS.length, 120], 의뢰: [QUESTS.length, 1000], 장비: [EQUIPS.length, 1500], 재료소모품: [GOODS.length, 500], 몬스터: [MONSTERS.length, 300], 우두머리: [BOSSES.length, 60], 던전: [MAPS.filter(m => m.instance).length, 40], 세력: [FACTIONS.length, 14], 주민: [NPCS.length, 100] };
  return { err, warn, goal, cat, near: { pair, v: +near.toFixed(3) } };
}
if (process.argv[1]?.endsWith('validate.ts')) {
  const r = validate(); console.table(Object.fromEntries(Object.entries(r.goal).map(([k, [a, b]]) => [k, { 현재: a, 목표: b, 달성: a >= b ? '예' : '미달' }]))); console.log('의뢰 분류', r.cat, '\n가장 비슷한 직업 쌍', r.near); r.warn.forEach(w => console.warn('주의:', w)); mkdirSync('test-output', { recursive: true }); writeFileSync('test-output/validate.json', JSON.stringify(r, null, 1));
  if (r.err.length) { console.error(`\n오류 ${r.err.length}건`); r.err.slice(0, 60).forEach(e => console.error(' -', e)); process.exit(1); } console.log('\n콘텐츠 검증 통과: 오류 0건');
}
