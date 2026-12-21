import type { EquipSlot, ItemDef, Recipe, Stat } from '../types.ts';
import { CLASSES } from './classes/index.ts';
import { WEAPON_NAME } from './skillkit.ts';
import { TERRITORIES } from './territories.ts';
import { BOSSES, MONSTERS } from './monsters.ts';

export const RARITY = ['일반', '고급', '희귀', '영웅', '전설', '신화'];
export const RARITY_COLOR = ['#d8d8d8', '#6ad06a', '#5aa0f0', '#b070f0', '#f0a030', '#f05070'];
export const SLOT_NAME: Record<EquipSlot, string> = { weapon: '무기', head: '머리', body: '갑옷', gloves: '장갑', boots: '신발', cape: '망토', ring: '반지', amulet: '목걸이' };
export const SLOTS = Object.keys(SLOT_NAME) as EquipSlot[];
const TIER_NAME = ['낡은', '견습', '단단한', '쇠테', '벼린', '은빛', '기사단', '월광', '화염벼림', '흑철', '청옥', '서리', '금문', '태양', '영혼', '제국', '폭풍', '심연', '망각', '성역'];
export const tierLevel = (t: number) => t === 1 ? 1 : (t - 1) * 10;
export const tierOf = (level: number) => Math.max(1, Math.min(20, Math.floor(level / 10) + 1));
export const weaponAtk = (l: number) => 8 + l * 1.9 + l * l * 0.012;
const armorDef = (l: number) => 3 + l * 0.75;
const RM = [1, 1.12, 1.26, 1.42, 1.6, 1.8];
const WEAPON_STAT: Record<string, Stat> = {}; for (const c of CLASSES) WEAPON_STAT[c.weapon] ??= c.primary;
const PIECE: Record<'heavy' | 'light' | 'cloth', [string, Partial<Record<EquipSlot, string>>, Stat]> = {
  heavy: ['판금', { head: '투구', body: '갑주', gloves: '건틀릿', boots: '철화' }, 'str'], light: ['가죽', { head: '두건', body: '경갑', gloves: '장갑', boots: '장화' }, 'dex'], cloth: ['비단', { head: '관', body: '도포', gloves: '수갑', boots: '당혜' }, 'int'],
};
const PM: Record<string, number> = { head: 0.8, body: 1.4, gloves: 0.6, boots: 0.6 };
const price = (l: number, r: number) => Math.round((20 + l * l * 0.9) * (1 + r * 0.9));
const eq: ItemDef[] = [];
const add = (i: Omit<ItemDef, 'type' | 'price'> & { price?: number }) => eq.push({ type: 'equip', price: price(i.level, i.rarity), ...i });
function weapon(id: string, name: string, w: string, level: number, rarity: number, source: string, extra: Partial<ItemDef> = {}) {
  add({ id, name, slot: 'weapon', weapon: w, level, tier: tierOf(level), rarity, atk: Math.round(weaponAtk(level) * RM[rarity]), stats: rarity ? { [WEAPON_STAT[w]]: Math.round((2 + level * 0.22) * RM[rarity]) } : {}, desc: `${WEAPON_NAME[w]} 계열 무기.`, icon: `w_${w}`, source, ...extra });
}
for (let t = 1; t <= 20; t++) for (const w of Object.keys(WEAPON_NAME)) weapon(`wp_${w}_${t}`, `${TIER_NAME[t - 1]} ${WEAPON_NAME[w]}`, w, tierLevel(t), t % 5 === 0 ? 1 : 0, t <= 14 ? 'shop' : 'drop');
for (let t = 1; t <= 20; t++) for (const a of ['heavy', 'light', 'cloth'] as const) { const [mat, pieces, st] = PIECE[a]; const l = tierLevel(t); for (const [slot, n] of Object.entries(pieces)) add({ id: `ar_${a}_${slot}_${t}`, name: `${TIER_NAME[t - 1]} ${mat} ${n}`, slot: slot as EquipSlot, armor: a, level: l, tier: t, rarity: 0, def: Math.round(armorDef(l) * PM[slot] * (a === 'heavy' ? 1.25 : a === 'light' ? 1 : 0.8)), hp: Math.round((6 + l * 1.4) * PM[slot]), stats: { [st]: Math.round(1 + l * 0.08) }, desc: `${mat}으로 지은 방어구.`, icon: `a_${a}_${slot}`, source: t <= 14 ? 'shop' : 'drop' }); }
// 지역 세트: 영토마다 방어구 계열별 5부위 + 장신구
for (const T of TERRITORIES) { const l = T.level[0] < 5 ? 10 : T.level[0];
  for (const a of ['heavy', 'light', 'cloth'] as const) { const [, pieces, st] = PIECE[a]; const set = `set_${T.no}_${a}`; for (const [slot, n] of [...Object.entries(pieces), ['cape', '망토']] as [EquipSlot, string][]) add({ id: `rg_${T.no}_${a}_${slot}`, name: `${T.gear}의 ${{ heavy: '수호', light: '질풍', cloth: '현자' }[a]} ${n}`, slot, armor: a, level: l, tier: tierOf(l), rarity: 2, def: Math.round(armorDef(l) * (PM[slot] ?? 0.5) * RM[2]), hp: Math.round((10 + l * 1.8) * (PM[slot] ?? 0.5)), stats: { [st]: Math.round(3 + l * 0.14), vit: Math.round(2 + l * 0.08) }, set, desc: `${T.name}의 장인이 지은 세트 방어구.`, icon: `a_${a}_${slot}`, source: 'craft' }); }
  for (const [slot, n, st] of [['ring', '가락지', 'str'], ['ring', '옥환', 'int'], ['amulet', '목걸이', 'dex'], ['amulet', '노리개', 'luk']] as [EquipSlot, string, Stat][]) add({ id: `ac_${T.no}_${slot}_${st}`, name: `${T.gear} ${n}`, slot, armor: 'any', level: l, tier: tierOf(l), rarity: 2, hp: Math.round(10 + l * 2), stats: { [st]: Math.round(3 + l * 0.2) }, desc: `${T.name}의 기운이 깃든 장신구.`, icon: `c_${slot}`, source: 'drop' });
}
// 우두머리 전리품: 무기 2종 + 장신구
const wk = Object.keys(WEAPON_NAME);
BOSSES.forEach((b, i) => { const r = b.tier === 'main' ? 4 : 3; const l = Math.floor(b.level / 5) * 5; const nick = b.name.split(' ').at(-1)!;
  for (const k of [0, 1]) { const w = wk[(i * 2 + k) % wk.length]; weapon(`bs_${b.id}_${w}`, `${nick}의 ${WEAPON_NAME[w]}`, w, l, r, 'boss:' + b.id, { desc: `${b.title}. ${b.lore}` }); }
  add({ id: `bs_${b.id}_amulet`, name: `${nick}의 증표`, slot: i % 2 ? 'ring' : 'amulet', armor: 'any', level: l, tier: tierOf(l), rarity: r, hp: Math.round(30 + l * 5), atk: Math.round(l * 0.25), stats: { str: Math.round(l * 0.12), dex: Math.round(l * 0.12), int: Math.round(l * 0.12), luk: Math.round(l * 0.12) }, desc: `${b.name}을(를) 쓰러뜨린 증표.`, icon: i % 2 ? 'c_ring' : 'c_amulet', source: 'boss:' + b.id }); });
// 직업 전용 무기: 전직 단계마다 하나 (비전 직업은 신화 등급까지)
for (const c of CLASSES) for (const s of c.stages) { if (!c.hidden && s.stage === 1) continue; const sk = c.skills.filter(k => k.stage === s.stage && k.type === 'active')[0]; weapon(`cl_${c.id}_${s.stage}`, `${s.name}의 ${WEAPON_NAME[c.weapon]} 「${sk.name}」`, c.weapon, s.level, c.hidden ? [2, 3, 4, 5][s.stage - 1] : [2, 2, 3, 4][s.stage - 1], 'advance', { classId: c.id, stats: { [c.primary]: Math.round(s.level * 0.35 + 3), [c.secondary]: Math.round(s.level * 0.15 + 2) }, desc: `${s.name}만이 다룰 수 있다. ${c.lore}` }); }
// 정예 장신구: 종마다 하나. 정예를 노려 사냥하거나 그 종의 전리품을 모아 만든다
const EL_STAT: Record<string, [Stat, Stat]> = { steel: ['str', 'vit'], fire: ['int', 'str'], ice: ['int', 'vit'], volt: ['dex', 'int'], wind: ['dex', 'luk'], earth: ['vit', 'str'], light: ['int', 'luk'], dark: ['luk', 'str'], spirit: ['luk', 'int'], poison: ['luk', 'dex'], blood: ['str', 'luk'], arcane: ['int', 'dex'], time: ['luk', 'vit'], nature: ['dex', 'vit'], star: ['int', 'vit'], void: ['luk', 'int'] };
const TROPHY: Record<string, [string, string]> = { slime: ['점액핵', '점액이 끊임없이 꿈틀댄다'], beast: ['발톱', '아직 날이 서 있다'], bird: ['깃', '바람이 없어도 떨린다'], ghost: ['넋조각', '귀를 대면 한숨이 들린다'], humanoid: ['휘장', '주인의 이름이 긁혀 지워졌다'], golem: ['파편', '밤이면 원래 자리로 구르려 한다'], insect: ['더듬이', '위험한 쪽을 가리킨다'], serpent: ['비늘', '빛을 비추면 색이 바뀐다'], plant: ['씨앗', '심으면 안 될 것 같다'], turtle: ['등껍질 조각', '나이테가 새겨져 있다'], dragon: ['어린뿔', '만지면 따뜻하다'], flame: ['불씨', '물에 넣어도 꺼지지 않는다'] };
const regular = MONSTERS.filter(m => !m.elite);
regular.forEach((m, i) => { const [slot, noun] = ([['ring', '가락지'], ['amulet', '목걸이'], ['cape', '망토']] as [EquipSlot, string][])[i % 3]; const l = Math.max(10, Math.floor(m.level / 5) * 5); const [a, b] = EL_STAT[m.element];
  add({ id: m.id.replace('mob', 'el'), name: `${m.name} ${noun}`, slot, armor: 'any', level: l, tier: tierOf(l), rarity: 2, hp: Math.round(8 + l * 1.6), def: slot === 'cape' ? Math.round(armorDef(l) * 0.55) : undefined, stats: { [a]: Math.round(4 + l * 0.2), [b]: Math.round(2 + l * 0.1) }, desc: `정예 ${m.name}에게서 얻거나 그 전리품으로 만든다.`, icon: slot === 'cape' ? 'a_light_cape' : `c_${slot}`, source: 'elite:' + m.id }); });
export const EQUIPS = eq;

const item = (id: string, name: string, type: 'use' | 'mat', level: number, rarity: number, pr: number, desc: string, icon: string, source: string, use?: ItemDef['use']): ItemDef => ({ id, name, type, level, rarity, price: pr, desc, icon, source, use });
export const GOODS: ItemDef[] = [
  ...[['작은', 1, 80, 12], ['', 20, 300, 45], ['진한', 50, 1000, 140], ['농축', 90, 2800, 380], ['정제', 130, 6000, 800], ['성수', 170, 12000, 1600]].map(([n, l, v, p], i) => item(`hp_${i + 1}`, `${n} 생명 물약`.trim(), 'use', l as number, 0, p as number, `생명력을 ${v} 회복한다.`, 'u_hp', 'shop', { hp: v as number })),
  ...[['작은', 1, 30, 15], ['진한', 40, 60, 90], ['농축', 100, 100, 400]].map(([n, l, v, p], i) => item(`mp_${i + 1}`, `${n} 기력 물약`, 'use', l as number, 0, p as number, `자원을 ${v} 회복한다.`, 'u_mp', 'shop', { mp: v as number })),
  item('scroll_town', '귀환 부적', 'use', 1, 0, 60, '가장 가까운 수도로 돌아간다.', 'u_scroll', 'shop', { town: true }), item('feather', '불사조 깃털', 'use', 1, 2, 800, '곁에 쓰러진 동료를 되살린다.', 'u_feather', 'shop', { rez: true }),
  ...Object.entries({ atk: '용맹의 국밥', def: '든든한 산채비빔밥', haste: '바람떡', crit: '매운 떡볶이', regen: '삼계탕', gain: '한과 한 접시' }).map(([b, n]) => item(`food_${b}`, n, 'use', 10, 1, 180, '먹으면 5분간 힘이 솟는다.', 'u_food', 'craft', { buff: b })),
  ...TERRITORIES.flatMap(t => t.mats.map((m, i) => item(`mat_${t.no}_${i + 1}`, m, 'mat', t.level[0], i === 2 ? 1 : 0, Math.round(5 + t.level[0] * 0.8), `${t.name}에서 나는 제작 재료.`, `m_${i}`, 'drop'))),
  ...regular.map(m => item(m.id.replace('mob', 'tro'), `${m.name} ${TROPHY[m.plan][0]}`, 'mat', m.level, 0, Math.round(4 + m.level * 0.6), `${TROPHY[m.plan][1]}. 정예 장신구를 만드는 재료.`, `t_${m.plan}`, 'drop')),
  ...TERRITORIES.map(t => item(`mat_boss_${t.no}`, `${t.gear}의 핵`, 'mat', t.level[1], 3, 500 + t.level[1] * 10, `${t.name} 우두머리의 힘이 굳은 결정. 상위 제작에 쓴다.`, 'm_core', 'boss')),
  item('dust', '강화 가루', 'mat', 1, 0, 10, '장비를 분해하면 나온다. 강화에 쓴다.', 'm_dust', 'dismantle'), item('essence', '마력 정수', 'mat', 50, 2, 200, '희귀 이상 장비를 분해하면 나온다. 7강 이상 강화에 필요하다.', 'm_core', 'dismantle'),
  item('token_raid', '심연의 증표', 'mat', 150, 3, 0, '심연 난이도 던전의 보상. 신화 장비 제작에 쓴다.', 'm_token', 'raid'),
];
export const ITEMS: ItemDef[] = [...EQUIPS, ...GOODS];
export const ITEM: Record<string, ItemDef> = Object.fromEntries(ITEMS.map(i => [i.id, i]));

/** 세트 효과: 2/4/5 부위 */
export const SET_BONUS = (set: string) => { const [, t, a] = set.split('_'); const k = +t; return { name: `${TERRITORIES[k - 1].gear}의 ${{ heavy: '수호', light: '질풍', cloth: '현자' }[a as 'heavy']} 세트`, two: { hp: 40 + k * 60 }, four: a === 'heavy' ? { guard: 6 } : a === 'light' ? { crit: 6 } : { mp: 10 }, five: { dmg: 8 } }; };
export const RECIPES: Recipe[] = [
  ...EQUIPS.filter(i => i.set).map(i => { const t = +i.set!.split('_')[1]; return { id: 'r_' + i.id, result: i.id, count: 1, level: i.level, gold: i.price, mats: [[`mat_${t}_1`, 6], [`mat_${t}_2`, 4], [`mat_${t}_3`, i.slot === 'body' ? 5 : 3]] as [string, number][] }; }),
  ...Object.keys(WEAPON_NAME).map((w, i) => ({ id: `r_core_${w}`, result: EQUIPS.find(e => e.weapon === w && e.source.startsWith('boss:b1') && e.rarity >= 3)?.id ?? EQUIPS.filter(e => e.weapon === w && e.source.startsWith('boss:')).at(-1)?.id ?? `wp_${w}_20`, count: 1, level: 100, gold: 20000, mats: [[`mat_boss_${(i % 6) + 7}`, 5], ['essence', 10], ['token_raid', 3]] as [string, number][] })),
  ...['atk', 'def', 'haste', 'crit', 'regen', 'gain'].map((b, i) => ({ id: 'r_food_' + b, result: 'food_' + b, count: 2, level: 10, gold: 40, mats: [[`mat_${1 + (i % 3)}_1`, 2], [`mat_${1 + (i % 3)}_2`, 1]] as [string, number][] })),
  ...regular.map(m => { const r = m.id.replace('mob', 'el'), e = EQUIPS.find(x => x.id === r)!; return { id: 'r_' + r, result: r, count: 1, level: e.level, gold: e.price, mats: [[m.id.replace('mob', 'tro'), 20], [`mat_${m.territory}_3`, 4]] as [string, number][] }; }),
  { id: 'r_feather', result: 'feather', count: 1, level: 30, gold: 300, mats: [['mat_3_2', 3], ['dust', 5]] },
];
export const RECIPE: Record<string, Recipe> = Object.fromEntries(RECIPES.map(r => [r.id, r]));
export const SHOP: ItemDef[] = ITEMS.filter(i => i.source === 'shop');
