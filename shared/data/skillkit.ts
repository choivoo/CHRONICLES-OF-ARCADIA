import type { ActiveSkill, ClassDef, Element, PassiveSkill, Skill, SkillKind, StageDef, StatusKind } from '../types.ts';
import type { RawClass } from './classes/raw.ts';

export const ELEMENT_NAME: Record<Element, string> = { steel: '강철', fire: '화염', ice: '냉기', volt: '전격', wind: '바람', earth: '대지', light: '빛', dark: '어둠', spirit: '영혼', poison: '독', blood: '피', arcane: '비전', time: '시간', nature: '자연', star: '별', void: '공허' };
export const STATUS_NAME: Record<StatusKind, string> = { burn: '화상', freeze: '빙결', slow: '둔화', stun: '기절', poison: '중독', bleed: '출혈', weak: '방어 약화', root: '속박', silence: '침묵' };
export const STATUSES = Object.keys(STATUS_NAME) as StatusKind[];
export const BUFF_NAME: Record<string, string> = { atk: '공격력 +25%', def: '받는 피해 -25%', haste: '이동·시전 속도 +25%', crit: '치명타 확률 +20%', regen: '초당 생명력 2% 재생', reflect: '받은 피해의 30% 반사', stealth: '은신(적이 인식하지 못함)', evade: '회피율 +25%', gain: '자원 획득량 +50%', lifesteal: '피해의 8% 흡혈', thorns: '받은 피해의 15% 반사', guard: '받는 피해 -15%', revive: '쓰러질 때 1회 부활' };
const MODS = new Set(['big', 'far', 'fin', 'life', 'knock', 'pull', 'launch', 'exec', 'back', 'party', 'taunt', 'shield', 'heal', 'summon', 'trap', 'cooldown']);

interface KindSpec { p: number; cost: number; cd: number; box: [number, number, number, number]; t: number; aim: ActiveSkill['targeting']; dur?: number; anim: 'attack' | 'cast'; text: string }
/** box = 시전자 기준 (앞쪽 x, 중심 y, 너비, 높이) */
export const KIND: Record<SkillKind, KindSpec> = {
  slash: { p: 1.5, cost: 10, cd: 1.2, box: [0, 0, 92, 64], t: 6, aim: 'forward', anim: 'attack', text: '전방을 크게 벤다' },
  thrust: { p: 1.65, cost: 10, cd: 1.1, box: [0, 0, 124, 34], t: 4, aim: 'forward', anim: 'attack', text: '긴 직선으로 꿰뚫는다' },
  slam: { p: 2.1, cost: 16, cd: 3.5, box: [10, 8, 120, 80], t: 8, aim: 'forward', anim: 'attack', text: '땅을 내리쳐 충격을 퍼뜨린다' },
  spin: { p: 1.4, cost: 16, cd: 4, box: [-85, 0, 170, 70], t: 8, aim: 'self', anim: 'attack', text: '회전하며 주위를 벤다' },
  dash: { p: 1.5, cost: 12, cd: 4, box: [0, 0, 170, 50], t: 8, aim: 'forward', anim: 'attack', text: '적을 뚫고 돌진한다' },
  leap: { p: 1.2, cost: 10, cd: 5, box: [-50, 0, 100, 80], t: 6, aim: 'self', anim: 'attack', text: '솟구치며 주위를 친다' },
  blink: { p: 0, cost: 12, cd: 5, box: [0, 0, 180, 40], t: 0, aim: 'forward', anim: 'cast', text: '바라보는 방향으로 순간이동한다' },
  shot: { p: 1.6, cost: 9, cd: 0.9, box: [0, 0, 380, 24], t: 1, aim: 'forward', anim: 'cast', text: '투사체를 쏜다' },
  fan: { p: 1.0, cost: 14, cd: 2.5, box: [0, 0, 300, 130], t: 5, aim: 'forward', anim: 'cast', text: '부채꼴로 투사체를 흩뿌린다' },
  pierce: { p: 1.7, cost: 14, cd: 3, box: [0, 0, 440, 30], t: 10, aim: 'forward', anim: 'cast', text: '모든 적을 꿰뚫는 투사체를 날린다' },
  homing: { p: 1.3, cost: 12, cd: 2.6, box: [0, 0, 360, 200], t: 1, aim: 'auto', anim: 'cast', text: '적을 추적하는 탄을 쏜다' },
  chain: { p: 1.45, cost: 15, cd: 3.2, box: [0, 0, 300, 160], t: 5, aim: 'auto', anim: 'cast', text: '적 사이를 연쇄하며 튄다' },
  beam: { p: 1.9, cost: 18, cd: 4, box: [0, 0, 340, 36], t: 10, aim: 'forward', anim: 'cast', text: '광선이 전방을 휩쓴다' },
  rain: { p: 1.2, cost: 20, cd: 6, box: [60, 0, 220, 170], t: 10, aim: 'area', dur: 1.5, anim: 'cast', text: '전방 상공에서 쏟아져 내린다' },
  nova: { p: 1.8, cost: 18, cd: 6, box: [-120, 0, 240, 130], t: 12, aim: 'self', anim: 'cast', text: '자신을 중심으로 폭발한다' },
  trap: { p: 2.4, cost: 14, cd: 6, box: [-40, 0, 80, 50], t: 8, aim: 'area', dur: 15, anim: 'cast', text: '밟으면 터지는 덫을 놓는다' },
  field: { p: 0.45, cost: 22, cd: 9, box: [-100, 0, 200, 90], t: 12, aim: 'area', dur: 6, anim: 'cast', text: '지속되는 영역을 펼친다' },
  summon: { p: 0.6, cost: 24, cd: 14, box: [-150, 0, 300, 160], t: 1, aim: 'self', dur: 20, anim: 'cast', text: '함께 싸울 존재를 불러낸다' },
  buff: { p: 0, cost: 18, cd: 18, box: [-200, 0, 400, 240], t: 6, aim: 'self', dur: 12, anim: 'cast', text: '전투 태세를 끌어올린다' },
  shield: { p: 1.8, cost: 18, cd: 12, box: [-200, 0, 400, 240], t: 6, aim: 'self', dur: 8, anim: 'cast', text: '피해를 흡수하는 보호막을 두른다' },
  heal: { p: 2.2, cost: 20, cd: 7, box: [-200, 0, 400, 240], t: 6, aim: 'self', anim: 'cast', text: '생명력을 회복한다' },
  counter: { p: 3.2, cost: 12, cd: 8, box: [-70, 0, 140, 80], t: 6, aim: 'self', dur: 1.2, anim: 'attack', text: '짧은 순간 공격을 막아내고 되받아친다' },
  form: { p: 0, cost: 30, cd: 60, box: [0, 0, 0, 0], t: 0, aim: 'self', dur: 20, anim: 'cast', text: '진정한 모습으로 변신한다' },
  pull: { p: 1.1, cost: 18, cd: 7, box: [20, 0, 240, 150], t: 12, aim: 'area', dur: 1, anim: 'cast', text: '적을 한 점으로 끌어모은다' },
  mark: { p: 3.0, cost: 14, cd: 8, box: [0, 0, 340, 160], t: 1, aim: 'auto', dur: 4, anim: 'cast', text: '표식을 남겨 4초 뒤 폭발시킨다' },
};
export const TRAITS: Record<string, { v: number; text: (v: string) => string; pct?: boolean }> = {
  crit: { v: 8, text: v => `치명타 확률이 ${v}% 증가한다` }, critdmg: { v: 25, text: v => `치명타 피해가 ${v}% 증가한다` },
  lifesteal: { v: 4, text: v => `입힌 피해의 ${v}%를 흡수한다` }, exec: { v: 25, text: v => `생명력 30% 이하의 적에게 피해가 ${v}% 증가한다` },
  back: { v: 25, text: v => `적의 등 뒤를 치면 피해가 ${v}% 증가한다` }, first: { v: 45, text: v => `생명력이 가득한 적에게 피해가 ${v}% 증가한다` },
  air: { v: 22, text: v => `공중에서 입히는 피해가 ${v}% 증가한다` }, still: { v: 18, text: v => `1초 이상 멈춰 있으면 피해가 ${v}% 증가한다` },
  lowhp: { v: 35, text: v => `잃은 생명력에 비례해 피해가 최대 ${v}% 증가한다` }, status: { v: 20, text: v => `상태 이상에 걸린 적에게 피해가 ${v}% 증가한다` },
  gain: { v: 20, text: v => `자원 획득과 회복이 ${v}% 증가한다` }, thorns: { v: 20, text: v => `받은 피해의 ${v}%를 되돌려준다` },
  evade: { v: 8, text: v => `${v}% 확률로 공격을 피한다` }, summon: { v: 25, text: v => `소환수의 피해가 ${v}% 증가한다` },
  aura: { v: 6, text: v => `같은 지도에 있는 파티원의 피해가 ${v}% 증가한다` }, reset: { v: 1.5, text: v => `적을 처치하면 모든 재사용 대기시간이 ${v}초 줄어든다` },
  echo: { v: 12, text: v => `공격 기술이 ${v}% 확률로 한 번 더 발동한다` }, guard: { v: 10, text: v => `받는 피해가 ${v}% 감소한다` },
  speed: { v: 10, text: v => `이동 속도가 ${v}% 증가한다` }, killheal: { v: 6, text: v => `적을 처치하면 생명력을 ${v}% 회복한다` },
  revive: { v: 30, text: v => `쓰러질 때 생명력 ${v}%로 되살아난다 (3분에 1회)` }, range: { v: 15, text: v => `기술의 사거리가 ${v}% 증가한다` },
  area: { v: 15, text: v => `기술의 범위가 ${v}% 증가한다` }, duration: { v: 25, text: v => `지속 피해와 영역·소환 시간이 ${v}% 증가한다` },
  combo: { v: 25, text: v => `마무리 기술의 자원 소모 효율이 ${v}% 증가한다` }, boss: { v: 18, text: v => `우두머리에게 입히는 피해가 ${v}% 증가한다` },
  mp: { v: 20, text: v => `기술의 자원 소모가 ${v}% 감소한다` }, cooldown: { v: 10, text: v => `재사용 대기시간이 ${v}% 감소한다` },
};
export const RESOURCE_TEXT: Record<string, string> = {
  combo: '기술 적중마다 1점씩 쌓이고(최대 10), 마무리 기술이 모두 소모해 점당 피해 +15%', rage: '때리고 맞을수록 차오르며, 많이 쌓일수록 피해 증가(최대 +30%). 전투를 쉬면 식는다',
  heat: '기술마다 열이 오른다. 70 이상이면 피해 +25%, 100에 닿으면 3초간 과열되어 기술을 쓸 수 없다', mana: '최대치가 크고 천천히 회복되는 자원',
  focus: '멈춰 있으면 빠르게, 움직이면 느리게 회복된다', energy: '최대치는 작지만 매우 빠르게 회복된다', soul: '적중과 처치로만 얻는다. 처치 시 크게 회복',
  ammo: '8발을 다 쓰면 1.5초간 재장전한다', charge: '2.5초마다 하나씩, 최대 5개까지 충전된다', balance: '기술을 쓸 때마다 음과 양으로 기운다. 중심에 가까울수록 피해 +30%, 끝에 닿으면 피해 -20%',
  blood: '생명력을 대가로 기술을 쓴다. 생명력이 낮을수록 피해 증가', rhythm: '0.5~1.5초 간격으로 기술을 이으면 박자가 쌓여(최대 8) 피해가 박자당 6% 증가', sigil: '적중하면 적에게 각인이 쌓이고(최대 5), 마무리 기술이 터뜨려 개당 피해 +30%', faith: '시간과 회복·보호 행동으로 차오르며, 높을수록 회복·보호 효과 증가',
};
const STAGE_LEVEL = [10, 40, 100, 160] as const;
const UNLOCK = [[10, 10, 15, 20], [40, 50, 60], [100, 115, 130], [160, 175]];

export function traitValue(p: PassiveSkill, rank: number) { return p.value * (1 + p.scale * (rank - 1)); }
const num = (v: number) => (Math.round(v * 10) / 10).toString();

function parseSkill(raw: RawClass, stage: 1 | 2 | 3 | 4, slot: number, idx: number, text: string): Skill {
  const cut = text.lastIndexOf(' ');
  const name = text.slice(0, cut).trim(); let spec = text.slice(cut + 1).trim();
  const id = `${raw.id}_${stage}${idx + 1}`; const unlock = UNLOCK[stage - 1][idx];
  if (spec[0] === '+') {
    const trait = spec.slice(1); const t = TRAITS[trait];
    if (!t) throw new Error(`알 수 없는 특성 ${trait} (${raw.n} ${name})`);
    const value = t.v * (0.8 + stage * 0.2);
    return { type: 'passive', id, classId: raw.id, stage, slot, name, unlock, trait, value, scale: 0.08, desc: t.text(num(value)) + '.', fingerprint: `+${trait}` };
  }
  let element = raw.el as Element;
  if (spec.includes('@')) { const [a, b] = spec.split('@'); spec = a; element = b as Element; }
  const [kind, ...parts] = spec.split('.') as [SkillKind, ...string[]]; const k = KIND[kind];
  if (!k) throw new Error(`알 수 없는 기술 방식 ${kind} (${raw.n} ${name})`);
  let hits = 1; const mods: string[] = [], statuses: StatusKind[] = [], buffs: string[] = [];
  for (const p of parts) {
    if (/^x\d+$/.test(p)) hits = +p.slice(1);
    else if (p in STATUS_NAME) statuses.push(p as StatusKind);
    else if (p in ELEMENT_NAME) element = p as Element;
    else if (MODS.has(p)) mods.push(p);
    else if (p in BUFF_NAME) buffs.push(p);
    else throw new Error(`알 수 없는 수식 ${p} (${raw.n} ${name})`);
  }
  const ultimate = stage === 4 && idx === 0; const movement = ['dash', 'leap', 'blink'].includes(kind);
  const big = mods.includes('big') ? 1.35 : 1, far = mods.includes('far') ? 1.4 : 1;
  const stageMul = [1, 1.35, 1.8, 2.6][stage - 1];
  // 다단 타격은 총합이 완만하게만 늘도록 타격당 배율을 나눈다
  const power = +(k.p * stageMul * (1 + (big - 1) * 0.6) * Math.pow(hits, -0.62) * (statuses.length ? 0.93 : 1)).toFixed(3);
  const [x, y, w, h] = k.box; const width = w * big * far;
  const hitbox = { x: x < 0 ? -width / 2 : x, y, w: Math.round(width), h: Math.round(h * big) };
  const cooldown = +(ultimate ? Math.max(30, k.cd) : k.cd * (1 + (stage - 1) * 0.15)).toFixed(1);
  const cost = Math.round(k.cost * (ultimate ? 1.6 : 1 + (stage - 1) * 0.1));
  const fx: string[] = [];
  if (hits > 1) fx.push(kind === 'summon' ? `${hits}체를 부른다` : kind === 'blink' ? `도착 지점에 ${hits}회 피해를 준다` : `${hits}회 타격`);
  if (mods.includes('fin')) fx.push('쌓인 자원을 모두 소모하는 마무리 기술');
  if (statuses.length) fx.push(statuses.map(s => STATUS_NAME[s]).join('·') + ' 부여');
  if (mods.includes('life')) fx.push('피해의 20%만큼 생명력 흡수');
  if (mods.includes('exec')) fx.push('생명력이 30% 이하인 적에게 피해 1.8배');
  if (mods.includes('back')) fx.push('등 뒤에서 피해 1.5배');
  if (mods.includes('knock')) fx.push('적을 밀쳐낸다'); if (mods.includes('pull')) fx.push('적을 끌어당긴다'); if (mods.includes('launch')) fx.push('적을 띄운다');
  if (mods.includes('taunt')) fx.push('적의 시선을 끈다'); if (mods.includes('party')) fx.push('파티 전체에 적용');
  if (mods.includes('shield')) fx.push('보호막을 얻는다'); if (mods.includes('heal')) fx.push('생명력을 회복한다');
  if (mods.includes('summon')) fx.push('분신을 남긴다'); if (mods.includes('trap')) fx.push('떠난 자리에 덫을 남긴다');
  if (buffs.length) fx.push(buffs.map(b => BUFF_NAME[b]).join(', '));
  const desc = `${ELEMENT_NAME[element]}의 힘으로 ${k.text}.${fx.length ? ' ' + fx.join('. ') + '.' : ''}`;
  return {
    type: 'active', id, classId: raw.id, stage, slot, name, unlock, kind, mods, hits, statuses, buffs, element, ultimate, movement, power, scale: 0.07, cost, cooldown, hitbox,
    targeting: mods.includes('party') ? 'party' : k.aim, maxTargets: k.t, duration: k.dur ?? 0, anim: k.anim, vfx: `${kind}_${element}`, sound: `${kind}:${element}`, desc,
    fingerprint: [kind, hits, element, ...[...mods, ...statuses, ...buffs].sort()].join('.'),
  };
}
const WEAPON_BASIC: Record<string, [boolean, number, number, number]> = {
  sword: [false, 66, 1, 0.45], greatsword: [false, 84, 1.45, 0.7], dualsword: [false, 58, 0.75, 0.32], spear: [false, 98, 1.05, 0.5], axe: [false, 68, 1.3, 0.6], shield: [false, 54, 1, 0.5],
  gauntlet: [false, 50, 0.72, 0.3], runeblade: [false, 72, 1.1, 0.5], hammer: [false, 66, 1.4, 0.65], dagger: [false, 48, 0.7, 0.28], scythe: [false, 90, 1.3, 0.62], whip: [false, 116, 0.95, 0.5], fan: [false, 60, 0.85, 0.38],
  staff: [true, 280, 1, 0.55], wand: [true, 260, 0.85, 0.45], orb: [true, 250, 0.9, 0.48], tome: [true, 260, 1, 0.55], bow: [true, 360, 1, 0.5], crossbow: [true, 340, 1.25, 0.65],
  kunai: [true, 240, 0.7, 0.33], talisman: [true, 270, 0.9, 0.48], bell: [true, 200, 0.9, 0.46], lute: [true, 240, 0.9, 0.5], gun: [true, 380, 1.35, 0.7], doll: [true, 220, 0.85, 0.45],
};
export const WEAPON_NAME: Record<string, string> = { sword: '검', greatsword: '대검', dualsword: '쌍검', spear: '창', axe: '도끼', shield: '방패', gauntlet: '권갑', runeblade: '룬검', hammer: '망치', dagger: '단검', scythe: '낫', whip: '채찍', fan: '부채', staff: '지팡이', wand: '마법봉', orb: '보주', tome: '마도서', bow: '활', crossbow: '쇠뇌', kunai: '표창', talisman: '부적', bell: '방울', lute: '비파', gun: '총포', doll: '꼭두' };

export function buildClass(raw: RawClass, no: number, family: string, extra?: { secret: [string, string, number, string]; trial: string }): ClassDef {
  const names = [raw.n, ...raw.stages.split(',')];
  const rows = raw.kit.trim().split('\n').map(l => l.trim().split(', '));
  const counts = [4, 3, 3, 2];
  if (rows.length !== 4 || rows.some((r, i) => r.length !== counts[i])) throw new Error(`${raw.n}: 기술 구성이 4/3/3/2 가 아닙니다 (${rows.map(r => r.length)})`);
  let slot = 0; const skills: Skill[] = [];
  rows.forEach((r, i) => r.forEach((t, j) => skills.push(parseSkill(raw, (i + 1) as 1, slot++, j, t))));
  const [head, outfit, main, accent, hair] = raw.look.split(',');
  const wb = WEAPON_BASIC[raw.w];
  const stages = names.map((name, i): StageDef => {
    const st = (i + 1) as 1 | 2 | 3 | 4; const own = skills.filter(s => s.stage === st);
    const act = own.filter(s => s.type === 'active') as ActiveSkill[], pas = own.filter(s => s.type === 'passive') as PassiveSkill[];
    const signature = [...act].reverse().find(s => !s.movement) ?? act[0];
    return {
      id: `${raw.id}_s${st}`, classId: raw.id, stage: st, name, level: STAGE_LEVEL[i], skills: own.map(s => s.id),
      bonus: { [raw.p]: [5, 15, 35, 70][i], [raw.s]: [2, 8, 18, 36][i], hp: [60, 300, 1200, 3600][i] },
      mechanic: i === 0 ? `${raw.res[1]}: ${RESOURCE_TEXT[raw.res[0]]}.` : `「${signature.name}」 — ${signature.desc} 「${pas[pas.length - 1].name}」 — ${pas[pas.length - 1].desc}`,
      maxGearTier: [4, 10, 16, 20][i], quest: `adv_${raw.id}_${st}`,
      trial: ['입문의 시험', '한계 돌파의 시험', '각성의 시험', '초월의 시험'][i], visual: ['기본 복장', '어깨 장식과 금테', '망토와 속성 문양', '후광과 왕관 장식'][i],
    };
  });
  return {
    id: raw.id, no, name: raw.n, family, hidden: !!extra, lore: raw.lore, weapon: raw.w, armor: raw.a, primary: raw.p, secondary: raw.s, role: raw.role, resource: raw.res[0] as ClassDef['resource'], resourceName: raw.res[1], element: raw.el as Element,
    look: { head, outfit, main, accent, hair }, stages, skills, basic: { ranged: wb[0], range: wb[1], power: wb[2], interval: wb[3] },
    secret: extra && { type: extra.secret[0], target: extra.secret[1], count: extra.secret[2], hint: extra.secret[3] }, trial: extra?.trial,
  };
}
