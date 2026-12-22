/** 게임 자료를 JSON 으로 내보낸다. 게임은 shared/data 의 TypeScript 원본을 직접 쓰며, 이 파일들은 검토·외부 도구용이다. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { CLASSES, SKILLS } from '../shared/data/classes/index.ts';
import { MAPS } from '../shared/data/maps.ts'; import { BOSSES, MONSTERS } from '../shared/data/monsters.ts'; import { EQUIPS, GOODS, RECIPES } from '../shared/data/items.ts'; import { QUESTS } from '../shared/data/quests.ts'; import { NPCS } from '../shared/data/world.ts'; import { FACTIONS } from '../shared/data/lore.ts'; import { TERRITORIES } from '../shared/data/territories.ts'; import { ACHIEVEMENTS } from '../shared/achievements.ts';
const all: Record<string, unknown[]> = { classes: CLASSES.map(({ skills: _, ...c }) => c), skills: SKILLS, maps: MAPS, monsters: MONSTERS, bosses: BOSSES, equipment: EQUIPS, goods: GOODS, recipes: RECIPES, quests: QUESTS, npcs: NPCS, factions: FACTIONS, territories: TERRITORIES, achievements: ACHIEVEMENTS };
mkdirSync('data/export', { recursive: true }); for (const [k, v] of Object.entries(all)) writeFileSync(`data/export/${k}.json`, JSON.stringify(v, null, 1));
const by = <T>(l: T[], f: (x: T) => string) => l.reduce<Record<string, number>>((a, x) => { a[f(x)] = (a[f(x)] ?? 0) + 1; return a; }, {});
const sum = { ...Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.length])), stages: CLASSES.reduce((a, c) => a + c.stages.length, 0), hiddenClasses: CLASSES.filter(c => c.hidden).length, activeSkills: SKILLS.filter(s => s.type === 'active').length, mapsByKind: by(MAPS, m => m.cat), questsByKind: by(QUESTS, q => q.cat), instanceDungeons: MAPS.filter(m => m.instance).length };
writeFileSync('data/summary.json', JSON.stringify(sum, null, 2) + '\n'); console.log(sum);
