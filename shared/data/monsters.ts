import type { BossDef, Element, MonsterDef } from '../types.ts';
import { TERRITORIES } from './territories.ts';

export const mapId = (n: number) => 'm' + String(n).padStart(3, '0');
const SIZE: Record<string, [number, number]> = { slime: [30, 24], beast: [40, 28], bird: [32, 26], ghost: [30, 36], humanoid: [26, 40], golem: [38, 44], insect: [36, 24], serpent: [44, 24], plant: [28, 38], turtle: [42, 28], dragon: [46, 36], flame: [26, 28] };
const EL_HUE: Record<Element, [string, string]> = { steel: ['#8a94a8', '#d8dce8'], fire: ['#d84a20', '#ffc040'], ice: ['#6ab8e8', '#f0fcff'], volt: ['#5a58c0', '#ffe840'], wind: ['#5ac0a0', '#e8fff0'], earth: ['#8a6438', '#d0a868'], light: ['#e8c860', '#fffbe0'], dark: ['#4a3868', '#a070d0'], spirit: ['#7aa0d8', '#d8f0ff'], poison: ['#6a9a30', '#c070e0'], blood: ['#a02838', '#f09080'], arcane: ['#8a4ac8', '#f0a0ff'], time: ['#a88a50', '#80f0e0'], nature: ['#4a9a40', '#c8e870'], star: ['#4a58b8', '#fff0a0'], void: ['#38205a', '#e060ff'] };
const AI_MOD: Record<string, { hp: number; atk: number; spd: number }> = {
  walker: { hp: 1, atk: 1, spd: 1 }, hopper: { hp: 0.9, atk: 1, spd: 1.2 }, charger: { hp: 1.1, atk: 1.25, spd: 1 }, shooter: { hp: 0.8, atk: 1.05, spd: 0.8 }, flyer: { hp: 0.75, atk: 0.95, spd: 1.2 }, caster: { hp: 0.75, atk: 1.2, spd: 0.7 },
  burrow: { hp: 1, atk: 1.3, spd: 1 }, bomber: { hp: 0.7, atk: 2, spd: 1.3 }, healer: { hp: 0.8, atk: 0.7, spd: 0.8 }, shielded: { hp: 1.4, atk: 0.95, spd: 0.7 }, splitter: { hp: 0.9, atk: 0.9, spd: 0.9 }, blinker: { hp: 0.8, atk: 1.15, spd: 1 }, summoner: { hp: 1.1, atk: 0.8, spd: 0.6 },
};
export const mobHp = (l: number) => Math.round(22 + l * 11 + l * l * 0.75);
export const mobAtk = (l: number) => Math.round(5 + l * 1.5 + l * l * 0.022);
export const mobExp = (l: number) => Math.round(6 + l * 2.6 + Math.pow(l, 1.75) * 0.5);

function shade(hex: string, f: number) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }

/** 지도 안에서의 배치: 종 번호 → 지도 번호(1~10) */
export const MOB_MAPS: Record<number, number[]> = { 2: [1, 2, 3], 3: [3, 4, 5], 5: [5, 6, 7], 6: [8, 9, 10], 7: [10, 11, 12], 9: [7, 12], 10: [6, 9, 12] };
const regular: MonsterDef[] = TERRITORIES.flatMap(t => t.mobs.map((s, i) => {
  const [name, plan, ai, el] = s.split(' '); const element = el as Element; const span = t.level[1] - t.level[0];
  const level = Math.min(198, Math.round(t.level[0] + (i / 11) * span * 0.92)); const m = AI_MOD[ai]; const [w, h] = SIZE[plan]; const f = 0.85 + ((i * 7) % 5) * 0.08;
  return { id: `mob_${t.no}_${i + 1}`, name, territory: t.no, level, plan, ai, element, elite: false, hp: Math.round(mobHp(level) * m.hp), atk: Math.round(mobAtk(level) * m.atk), def: Math.round(level * 1.6), speed: Math.round(48 * m.spd), exp: mobExp(level), gold: Math.round(4 + level * 1.7), w, h, hue: shade(EL_HUE[element][0], f), accent: EL_HUE[element][1], drops: [`mat_${t.no}_${(i % 3) + 1}`, `tro_${t.no}_${i + 1}`] };
}));
const ELITE_AI: Record<string, string> = { walker: 'charger', hopper: 'bomber', charger: 'shielded', shooter: 'blinker', flyer: 'shooter', caster: 'summoner', burrow: 'splitter', bomber: 'splitter', healer: 'summoner', shielded: 'charger', splitter: 'charger', blinker: 'caster', summoner: 'blinker' };
/** 정예: 원종의 행동에 두 번째 행동이 더해진다 (ai = "첫째+둘째") */
const elites: MonsterDef[] = regular.map(m => ({ ...m, id: m.id.replace('mob', 'elite'), name: '정예 ' + m.name, elite: true, ai: `${m.ai}+${ELITE_AI[m.ai]}`, level: m.level + 2, hp: m.hp * 7, atk: Math.round(m.atk * 1.45), def: Math.round(m.def * 1.3), exp: m.exp * 8, gold: m.gold * 7, w: Math.round(m.w * 1.4), h: Math.round(m.h * 1.4), accent: '#ffd040' }));
export const MONSTERS: MonsterDef[] = [...regular, ...elites];
export const MONSTER: Record<string, MonsterDef> = Object.fromEntries(MONSTERS.map(m => [m.id, m]));

const TIER = ['main', 'dungeon', 'dungeon', 'field', 'challenge'] as const; const BOSS_MAP = [8, 6, 7, 5, 10];
export const BOSSES: BossDef[] = TERRITORIES.flatMap(t => t.bosses.map((s, i) => {
  const [name, title, plan, el, ph, lore] = s.split('|'); const element = el as Element; const tier = TIER[i];
  const level = Math.min(200, Math.round(t.level[0] + (t.level[1] - t.level[0]) * [1, 0.65, 0.85, 0.75, 1][i]) + (tier === 'challenge' ? 2 : 0));
  const mul = { main: 45, dungeon: 22, field: 32, challenge: 55 }[tier]; const [w, h] = SIZE[plan];
  return { id: `b${String(t.no).padStart(2, '0')}_${i + 1}`, name, title, lore, plan, element, ai: 'boss', elite: false, territory: t.no, level, tier, map: mapId((t.no - 1) * 10 + BOSS_MAP[i]), phases: ph.split('/').map(p => p.split(',')),
    hp: Math.round(mobHp(level) * mul), atk: Math.round(mobAtk(level) * 1.9), def: Math.round(level * 2.2), speed: 62, exp: mobExp(level) * mul, gold: Math.round(level * 60), w: Math.round(w * 2.4), h: Math.round(h * 2.4), hue: EL_HUE[element][0], accent: EL_HUE[element][1], drops: [`mat_${t.no}_3`, `mat_boss_${t.no}`] };
}));
export const BOSS: Record<string, BossDef> = Object.fromEntries(BOSSES.map(b => [b.id, b]));
export const ELEMENT_HUE = EL_HUE;
