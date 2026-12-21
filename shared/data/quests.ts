import type { ActiveSkill, Objective, QuestDef } from '../types.ts';
import { CLASSES } from './classes/index.ts';
import { BOSS, BOSSES, MONSTER, MONSTERS, mapId, mobExp } from './monsters.ts';
import { ITEM } from './items.ts';
import { FACTIONS, FACTION, STORY } from './lore.ts';
import { MAP, MAPS } from './maps.ts';
import { TERRITORIES } from './territories.ts';
import { NPC, npcByShort, shortName } from './world.ts';

const exp = (l: number, k: number) => Math.round(mobExp(l) * k), gold = (l: number, k: number) => Math.round((20 + l * 8) * k);
export function objText(type: string, target: string, n: number): string {
  switch (type) {
    case 'kill': return `${MONSTER[target]?.name ?? '몬스터'} ${n}마리 처치`; case 'killT': return `${TERRITORIES[+target - 1].name}의 몬스터 ${n}마리 처치`; case 'boss': return `${BOSS[target]?.name} 처치${n > 1 ? ` ${n}회` : ''}`; case 'collect': return `${ITEM[target]?.name} ${n}개 모으기`; case 'visit': return `${MAP[target]?.name}에 도착하기`;
    case 'talk': return `${NPC[target]?.name}와(과) 대화`; case 'skill': return `「${CLASSES.flatMap(c => c.skills).find(s => s.id === target)?.name}」 ${n}회 사용`; case 'basic': return `기본 공격으로 ${n}회 적중`; case 'level': return `레벨 ${n} 달성`; case 'elite': return `정예 몬스터 ${n}마리 처치`; case 'dungeon': return target ? `${MAP[target]?.name} 돌파${n > 1 ? ` ${n}회` : ''}` : `던전 ${n}회 돌파`; case 'craft': return `장비나 음식 ${n}회 제작`; case 'enhance': return `장비 강화 ${n}회 시도`;
    case 'party': return `파티를 맺고 몬스터 ${n}마리 처치`; case 'secret': return `${MAP[target]?.name}의 비밀 발견`; case 'nohit': return `피격 없이 연속 ${n}마리 처치`; case 'air': return `공중에서 몬스터 ${n}마리 처치`; case 'status': return `상태 이상에 걸린 적 ${n}마리 처치`; case 'dungeonHard': return `심연 난이도 ${n}회 돌파`; case 'donate': return `길드에 ${n}골드 기부`; case 'anyboss': return `우두머리 ${n}회 처치`; case 'region': return `${TERRITORIES[+target - 1].name} 완성도 ${n}% 달성`; case 'dismantle': return `장비 ${n}개 분해`; case 'ult': return `궁극기 ${n}회 사용`; case 'map': return `서로 다른 지도 ${n}곳 방문`;
  } return type;
}
const ob = (type: string, target: string, count: number): Objective => ({ type, target, count, text: objText(type, target, count) });
const parse = (s: string) => { const [t, a, n] = s.split(':'); return ob(t, a, +n); };
const FAIL = '실패하지 않습니다. 쓰러지거나 접속이 끊겨도 진행이 서버에 남고, 포기하면 의뢰인에게 다시 받을 수 있습니다.';
const mk = (q: Partial<QuestDef> & Pick<QuestDef, 'id' | 'cat' | 'title' | 'level' | 'giver' | 'objectives' | 'rewards'>): QuestDef => ({ prereq: [], map: NPC[q.giver]?.map ?? '', start: [], end: [], failure: FAIL, ...q });
const Q: QuestDef[] = [];

// ── 본편 72편 ─────────────────────────────────────────────
let prev = '';
for (const c of STORY) c.quests.forEach((q, i) => {
  const npc = npcByShort(q.g, q.m); if (!npc) throw new Error(`본편 ${c.no}-${i + 1}: ${q.m}에 ${q.g}이(가) 없습니다`);
  const id = `main_${c.no}_${i + 1}`; const lv = c.lv + i * 2; const t = MAP[q.m].territory;
  Q.push(mk({ id, cat: '본편', title: `제${c.no}장 ${c.title} — ${q.t}`, level: Math.min(lv, 198), prereq: prev ? [prev] : [], giver: npc.id, start: q.s.split('|'), end: q.e.split('|'), objectives: [parse(q.o)], rewards: { exp: exp(lv, 26 + lv * 0.5), gold: gold(lv, 4), items: i === 2 ? [[`mat_boss_${t}`, 1]] : [[`hp_${Math.min(6, 1 + Math.floor(lv / 32))}`, 10]] },
    choices: q.ch?.map(([cid, text, reply, rep]) => { const [f, v] = rep.split(':'); return { id: cid, text, reply, rep: [[f, +v]] }; }) })); prev = id;
});
// ── 지역 의뢰 60편 ────────────────────────────────────────
for (const t of TERRITORIES) t.sides.forEach((s, i) => { const [title, a, b, o] = s.split('|'); const g = i % 2 ? `npc_${t.no}_7` : `npc_${t.no}_8`; const lv = t.level[0] + i * 3; const f = FACTIONS.find(x => x.territory.includes(t.no))!;
  Q.push(mk({ id: `side_${t.no}_${i + 1}`, cat: '지역', title, level: lv, giver: g, start: [`${shortName(NPC[g].name)}: ${a}`], end: [`${shortName(NPC[g].name)}: ${b}`], objectives: [parse(o)], rewards: { exp: exp(lv, 18), gold: gold(lv, 3), rep: [[f.id, 40]] } })); });
// ── 전직 360편: 직업마다 실제 쓰는 기술로 시험을 구성 ─────
const TRIAL_KILL: Record<string, (n: number) => Objective> = { still: n => ob('nohit', '', n), air: n => ob('air', '', n), status: n => ob('status', '', n) };
for (const c of CLASSES) { const mentor = (lv: number) => `npc_${Math.max(1, Math.min(12, TERRITORIES.findLast(t => t.level[0] <= lv)?.no ?? 1))}_5`;
  for (const s of c.stages) {
    const before = s.stage === 1 ? undefined : c.skills.filter(k => k.stage === s.stage - 1 && k.type === 'active') as ActiveSkill[]; const terr = Math.max(1, TERRITORIES.findLast(t => t.level[0] <= s.level)!.no);
    const passive = before && c.skills.filter(k => k.stage < s.stage && k.type === 'passive').map(k => k.type === 'passive' ? k.trait : '').find(t => TRIAL_KILL[t]);
    const objectives = s.stage === 1 ? [ob('level', '', 10)] : [ob('skill', before![before!.length - 1].id, 15 * s.stage), passive ? TRIAL_KILL[passive](6 * s.stage) : ob('killT', String(terr), 20 * s.stage), ...(s.stage >= 3 ? [ob('boss', `b${String(terr).padStart(2, '0')}_${s.stage === 3 ? 2 : 1}`, 1)] : [])];
    const g = mentor(s.level); const who = shortName(NPC[g].name);
    Q.push(mk({ id: s.quest, cat: c.hidden ? '비전 전직' : '전직', title: `${s.trial}: ${s.name}`, level: s.level, classId: c.id, stage: s.stage, prereq: c.hidden && s.stage === 1 ? [`hid_${c.id}_3`] : [], giver: g, hidden: c.hidden,
      start: s.stage === 1 ? [`${who}: ${c.lore}`, `${who}: 그 길이 네 길이냐? ${c.resourceName}을(를) 다루는 법부터 익히게 될 거다.`] : [`${who}: ${c.stages[s.stage - 2].name}의 틀은 이제 네게 좁다.`, `${who}: 「${before![before!.length - 1].name}」을(를) 몸이 먼저 기억할 때까지 되풀이해라. 그다음 문이 보일 거다.`],
      end: [`${who}: 오늘부터 너를 ${s.name}(이)라 부르겠다.`], objectives, rewards: { exp: exp(s.level, 20), gold: gold(s.level, 5), advance: c.id, sp: s.stage * 2, items: ITEM[`cl_${c.id}_${s.stage}`] ? [[`cl_${c.id}_${s.stage}`, 1]] : [[`wp_${c.weapon}_2`, 1]] } }));
  }
  if (c.hidden) { const h = CLASSES.indexOf(c) - 60; const t = (h % 12) + 1; const g = `npc_${t}_${h % 2 ? 7 : 5}`; const who = shortName(NPC[g].name); const bs = BOSSES[(h * 7 + 4) % 60]; const act = c.skills.find(k => k.type === 'active')!; const sec = mapId((h % 12) * 10 + 9);
    const base = { cat: '비전', giver: g, hidden: true, classId: c.id }; const lv = Math.max(30, bs.level);
    Q.push(mk({ ...base, id: `hid_${c.id}_1`, title: `${c.name}의 소문`, level: 30, start: [`${who}: ${c.secret!.hint}`, `${who}: 그대에게서 그 냄새가 난다. ${MAP[sec].name}에 흔적이 있을 거다.`], end: [`${who}: 역시 보았군. "${c.lore}" — 그 이야기는 사실이다.`], objectives: [ob('secret', sec, 1)], rewards: { exp: exp(40, 30), gold: gold(40, 4) } }));
    Q.push(mk({ ...base, id: `hid_${c.id}_2`, title: c.trial!, level: 40, prereq: [`hid_${c.id}_1`], start: [`${who}: 「${act.name}」. 이 이름을 감당하려면 먼저 버려야 할 것이 있다.`, `${who}: ${c.trial}이(가) 시작된다. 눈을 감지 마라.`], end: [`${who}: 버틴 자는 오랜만이다.`], objectives: [ob('elite', '', 5 + (h % 4) * 3), h % 3 === 0 ? ob('nohit', '', 12) : h % 3 === 1 ? ob('air', '', 20) : ob('status', '', 25)], rewards: { exp: exp(50, 40), gold: gold(50, 5) } }));
    Q.push(mk({ ...base, id: `hid_${c.id}_3`, title: `${bs.name.split(' ').at(-1)}의 앞에서`, level: lv, prereq: [`hid_${c.id}_2`], start: [`${who}: 마지막이다. ${bs.name}. ${bs.lore}`, `${who}: 이기고 돌아오면 ${c.name}의 이름을 주겠다.`], end: [`${who}: 기록하마. 오늘, 세상에 ${c.name}이(가) 한 명 늘었다.`], objectives: [ob('boss', bs.id, 1)], rewards: { exp: exp(lv, 60), gold: gold(lv, 8), unlock: c.id } })); }
}
// ── 우두머리 60편, 던전 24편, 탐험 24편, 장비 12편 ────────
for (const b of BOSSES) { const g = `npc_${b.territory}_6`; const who = shortName(NPC[g].name); Q.push(mk({ id: `boss_${b.id}`, cat: '토벌', title: `토벌령: ${b.name}`, level: Math.max(1, b.level - 2), giver: g, start: [`${who}: ${b.title}, ${b.name}. ${b.lore}`, `${who}: 소문난 수법은 ${b.phases.length}단계로 바뀐다더군. 바닥에 붉은 표시가 뜨면 피하게.`], end: [`${who}: 해냈군. 토벌 기록에 이름을 올리지.`], objectives: [ob('boss', b.id, 1)], rewards: { exp: exp(b.level, 40), gold: gold(b.level, 8), items: [[`mat_boss_${b.territory}`, 1]] } })); }
for (const m of MAPS.filter(m => m.cat === 'dungeon')) { const g = `npc_${m.territory}_6`; const who = shortName(NPC[g].name); Q.push(mk({ id: `dun_${m.id}`, cat: '던전', title: `${m.name} 돌파`, level: m.level[0], giver: g, start: [`${who}: ${m.name}은(는) 함께 가는 편이 낫소. 혼자라도 말리진 않겠소만.`], end: [`${who}: 살아 돌아온 게 가장 큰 전리품이오.`], objectives: [ob('dungeon', m.id, 2)], rewards: { exp: exp(m.level[0], 40), gold: gold(m.level[0], 6), items: [[`mat_${m.territory}_3`, 5]] } })); }
for (const t of TERRITORIES) {
  const sec = mapId((t.no - 1) * 10 + 9); const a = `npc_${t.no}_7`, who = shortName(NPC[a].name), smith = `npc_${t.no}_3`, lv = t.level[0] + 5;
  Q.push(mk({ id: `exp_secret_${t.no}`, cat: '비밀', title: `지도에 없는 곳: ${t.name}`, level: lv, giver: a, start: [`${who}: 이 땅엔 지도에 없는 곳이 하나 있지. 포털은 보이는 것만 있는 게 아니라네.`, `${who}: 벽 앞에서 위쪽을 눌러 보게. 반짝이는 자리가 있을 게야.`], end: [`${who}: 정말 다녀왔구먼! 거기 적힌 말은 자네만 알고 있게.`], objectives: [ob('secret', sec, 1)], rewards: { exp: exp(lv, 40), gold: gold(lv, 6), sp: 1 } }));
  Q.push(mk({ id: `exp_region_${t.no}`, cat: '탐험', title: `${t.name} 완주`, level: lv + 5, giver: a, start: [`${who}: ${t.desc} 구석구석 걸어 본 사람만 이 땅을 안다고 할 수 있지.`], end: [`${who}: 이제 자네가 내게 길을 알려 주게.`], objectives: [ob('region', String(t.no), 100)], rewards: { exp: exp(lv + 8, 60), gold: gold(lv, 10), items: [[`ac_${t.no}_ring_str`, 1]] } }));
  Q.push(mk({ id: `eqp_${t.no}`, cat: '장비', title: `${t.gear} 세트의 첫 조각`, level: lv, giver: smith, start: [`${shortName(NPC[smith].name)}: ${t.mats.join(', ')}. 이 셋이면 ${t.gear} 장비를 지을 수 있네. 직접 해 보겠나?`], end: [`${shortName(NPC[smith].name)}: 첫 작품치곤 숨을 쉬는군.`], objectives: [ob('craft', '', 1), ob('enhance', '', 3)], rewards: { exp: exp(lv, 25), gold: gold(lv, 5), items: [['dust', 20]] } }));
}
// ── 평판 39편 (비밀결사 제외 13세력 × 3단계) ──────────────
for (const f of FACTIONS.filter(f => f.territory.length)) [1, 2, 3].forEach(k => { const t = f.territory[(k - 1) % f.territory.length]; const T = TERRITORIES[t - 1]; const g = NPC[`npc_${t}_${f.territory.length === 1 || k === 1 ? 1 : 6}`].id; const who = shortName(NPC[g].name); const lv = T.level[0] + k * 4;
  Q.push(mk({ id: `rep_${f.id}_${k}`, cat: '평판', title: `${f.name}: ${['첫인상', '신뢰', '동맹'][k - 1]}`, level: lv, prereq: k > 1 ? [`rep_${f.id}_${k - 1}`] : [], giver: g, start: [`${who}: ${f.name}의 뜻은 하나요. ${f.goal}.`, [`${who}: 말보다 행동을 보고 싶소.`, `${who}: ${f.history}`, `${who}: 이제 그대를 손님이라 부르지 않겠소.`][k - 1]], end: [`${who}: ${f.name}은(는) 그대를 기억하겠소.`], objectives: [k === 1 ? ob('killT', String(t), 25) : k === 2 ? ob('collect', `mat_${t}_${1 + (k % 3)}`, 12) : ob('dungeon', mapId((t - 1) * 10 + 7), 1)], rewards: { exp: exp(lv, 30), gold: gold(lv, 5), rep: [[f.id, 100 * k]], items: [[f.gift, 3]] } })); });
// ── 길드 8, 파티 4, 일일 10, 주간 8 ───────────────────────
([['기부의 밤', [ob('donate', '', 1000)]], ['깃발 아래 모여', [ob('party', '', 60)]], ['길드 토벌전', [ob('anyboss', '', 5)]], ['대장간의 불', [ob('craft', '', 10)]], ['심연으로 가는 원정', [ob('dungeonHard', '', 3)]], ['정예 사냥 대회', [ob('elite', '', 20)]], ['던전 지도 제작', [ob('dungeon', '', 10)]], ['재활용의 미덕', [ob('dismantle', '', 30)]]] as [string, Objective[]][]).forEach(([title, objectives], i) => Q.push(mk({ id: `guild_${i + 1}`, cat: '길드', title, level: 20, guild: true, repeat: 'weekly', giver: 'npc_1_6', start: ['한별: 길드원 모두의 진행이 합쳐집니다. 함께 해 보세요.'], end: ['한별: 길드의 이름이 한 줄 더 길어졌네요.'], objectives, rewards: { exp: 5000, gold: 3000 } })));
([['둘이면 덜 무섭다', 15, [ob('party', '', 30)]], ['여섯 개의 그림자', 40, [ob('party', '', 100)]], ['함께 넘는 문', 50, [ob('party', '', 50), ob('dungeon', '', 3)]], ['심연의 약속', 150, [ob('dungeonHard', '', 1), ob('party', '', 50)]]] as [string, number, Objective[]][]).forEach(([title, lv, objectives], i) => Q.push(mk({ id: `party_${i + 1}`, cat: '파티', title, level: lv, party: true, giver: 'npc_1_6', prereq: i ? [`party_${i}`] : [], start: ['한별: 등을 맡길 사람이 있다는 건 갑옷 한 벌보다 든든한 일이지요.'], end: ['한별: 좋은 동료를 두셨네요. 그분도 그렇게 생각하실 거예요.'], objectives, rewards: { exp: exp(lv, 60), gold: gold(lv, 10), items: [['feather', 3]] } })));
([['몸풀기', [ob('basic', '', 60)]], ['오늘의 정예', [ob('elite', '', 2)]], ['부지런한 망치', [ob('enhance', '', 3)]], ['정리정돈', [ob('dismantle', '', 5)]], ['하늘을 나는 연습', [ob('air', '', 8)]], ['상태가 이상해', [ob('status', '', 12)]], ['산책 다섯 곳', [ob('map', '', 5)]], ['완벽한 하루', [ob('nohit', '', 10)]], ['던전 한 바퀴', [ob('dungeon', '', 1)]], ['큰 것 한 방', [ob('ult', '', 3)]]] as [string, Objective[]][]).forEach(([title, objectives], i) => Q.push(mk({ id: `daily_${i + 1}`, cat: '일일', title, level: i > 7 ? 30 : 10, repeat: 'daily', giver: '', start: ['매일 자정(한국 시각)에 새로 열립니다.'], end: ['오늘도 수고했어요.'], objectives, rewards: { exp: 0, gold: 300, items: [['dust', 5]] } })));
([['우두머리 순례', [ob('anyboss', '', 7)]], ['던전 정복자', [ob('dungeon', '', 12)]], ['심연 도전', [ob('dungeonHard', '', 3)]], ['장인의 한 주', [ob('craft', '', 10), ob('enhance', '', 15)]], ['정예 추적', [ob('elite', '', 25)]], ['대륙 유람', [ob('map', '', 30)]], ['동료와 함께', [ob('party', '', 150)]], ['무결점 사냥꾼', [ob('nohit', '', 40)]]] as [string, Objective[]][]).forEach(([title, objectives], i) => Q.push(mk({ id: `weekly_${i + 1}`, cat: '주간', title, level: 30, repeat: 'weekly', giver: '', start: ['매주 월요일 자정(한국 시각)에 새로 열립니다.'], end: ['이번 주도 대단했어요.'], objectives, rewards: { exp: 0, gold: 3000, items: [['essence', 3]] } })));

export const QUESTS = Q;
export const QUEST: Record<string, QuestDef> = Object.fromEntries(Q.map(q => [q.id, q]));
/** 반복 의뢰의 경험치는 받는 시점의 레벨로 계산 */
export const questExp = (q: QuestDef, level: number) => q.rewards.exp || exp(level, q.repeat === 'weekly' ? 120 : 20);
export { FACTION, MONSTERS };
