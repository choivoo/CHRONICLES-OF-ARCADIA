import { buildClass } from '../skillkit.ts';
import type { ActiveSkill, ClassDef, Skill } from '../../types.ts';
import { warrior } from './warrior.ts'; import { magic } from './magic.ts'; import { ranger } from './ranger.ts';
import { rogue } from './rogue.ts'; import { eastern } from './eastern.ts'; import { special } from './special.ts'; import { hidden } from './hidden.ts';

const groups: [string, typeof warrior][] = [['전사', warrior], ['마법', magic], ['사수', ranger], ['도적', rogue], ['동방', eastern], ['특수', special]];
let no = 0;
export const CLASSES: ClassDef[] = [
  ...groups.flatMap(([family, list]) => list.map(r => buildClass(r, ++no, family))),
  ...hidden.map(r => buildClass(r, ++no, '비전', r)),
];
export const CLASS: Record<string, ClassDef> = Object.fromEntries(CLASSES.map(c => [c.id, c]));
export const SKILLS: Skill[] = CLASSES.flatMap(c => c.skills);
export const SKILL: Record<string, Skill> = Object.fromEntries(SKILLS.map(s => [s.id, s]));
export const activeSkill = (id: string) => { const s = SKILL[id]; return s?.type === 'active' ? s as ActiveSkill : undefined; };

/** 10레벨 이전의 모험가. 90개 직업에는 포함하지 않는다. */
export const NOVICE: ClassDef = {
  id: 'novice', no: 0, name: '모험가', family: '초심', hidden: false, lore: '여명마을에서 막 길을 나선 이름 없는 여행자.', weapon: 'sword', armor: 'light', primary: 'str', secondary: 'vit', role: '초심자',
  resource: 'mana', resourceName: '기운', element: 'steel', look: { head: 'headband', outfit: 'light', main: '#6a7a50', accent: '#d8c8a0', hair: '#4a3020' }, stages: [], skills: [], basic: { ranged: false, range: 66, power: 1, interval: 0.45 },
};
CLASS.novice = NOVICE;
