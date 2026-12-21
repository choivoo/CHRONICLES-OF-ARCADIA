import type { ClassDef, EquipSlot, ItemInst, PassiveSkill, Stat } from './types.ts';
import { CLASS } from './data/classes/index.ts';
import { traitValue } from './data/skillkit.ts';
import { ITEM, SET_BONUS } from './data/items.ts';
import { mobExp } from './data/monsters.ts';

export const MAX_LEVEL = 200, MAX_RANK = 10, BAG_SIZE = 80, STORAGE_SIZE = 120, MAX_PLUS = 15, PARTY_MAX = 6;
export const expNeed = (l: number) => l >= MAX_LEVEL ? Infinity : Math.round(mobExp(l) * (8 + l * 1.4));
export interface BuildState { cls: string; stage: number; level: number; ranks: Record<string, number>; equip: Partial<Record<EquipSlot, ItemInst>>; mastery?: Record<string, number> }
export interface Derived { atk: number; def: number; hp: number; crit: number; critdmg: number; stats: Record<Stat, number>; t: Record<string, number>; dmg: number }
export const masteryLevel = (xp: number) => Math.min(50, Math.floor(Math.sqrt((xp || 0) / 40)));
export const plusMul = (p: number) => 1 + p * 0.06;
export const knownSkills = (c: ClassDef, stage: number, level: number) => c.skills.filter(s => s.stage <= stage && s.unlock <= level);
export const spTotal = (level: number, stage: number) => (level - 1) + [0, 2, 6, 12, 20][stage];

export function derive(b: BuildState): Derived {
  const c = CLASS[b.cls]; const l = b.level; const stats: Record<Stat, number> = { str: 4 + l * 0.4, dex: 4 + l * 0.4, int: 4 + l * 0.4, luk: 4 + l * 0.4, vit: 5 + l * 1.2 };
  stats[c.primary] = 8 + l * 2.2; stats[c.secondary] = Math.max(stats[c.secondary], 5 + l * 1.3);
  let hp = 90 + l * 28 + l * l * 0.35, def = 0, wAtk = 3, dmg = 0; const t: Record<string, number> = {}; const sets: Record<string, number> = {};
  for (const s of c.stages) if (s.stage <= b.stage) for (const [k, v] of Object.entries(s.bonus)) { if (k === 'hp') hp += v as number; else stats[k as Stat] += v as number; }
  for (const it of Object.values(b.equip)) { if (!it) continue; const d = ITEM[it.def]; if (!d || it.dur <= 0) continue; const m = plusMul(it.plus); wAtk += (d.atk ?? 0) * m; def += (d.def ?? 0) * m; hp += (d.hp ?? 0) * m; for (const [k, v] of Object.entries(d.stats ?? {})) stats[k as Stat] += v as number; if (d.set) sets[d.set] = (sets[d.set] ?? 0) + 1; }
  for (const [s, n] of Object.entries(sets)) { const bo = SET_BONUS(s); if (n >= 2) hp += bo.two.hp; if (n >= 4) for (const [k, v] of Object.entries(bo.four)) t[k] = (t[k] ?? 0) + v; if (n >= 5) dmg += bo.five.dmg; }
  const ml = Object.values(b.mastery ?? {}).reduce((a, x) => a + Math.floor(masteryLevel(x) / 10), 0); for (const k in stats) stats[k as Stat] += ml;
  for (const s of knownSkills(c, b.stage, l)) if (s.type === 'passive') t[s.trait] = (t[s.trait] ?? 0) + traitValue(s as PassiveSkill, b.ranks[s.id] ?? 1);
  hp += stats.vit * 6; const p = stats[c.primary], q = stats[c.secondary];
  return { atk: wAtk + p * 0.9 + q * 0.35 + l * 1.5, def, hp: Math.round(hp), crit: 5 + stats.luk * 0.03 + stats.dex * 0.02 + (t.crit ?? 0), critdmg: 150 + (t.critdmg ?? 0), stats, t, dmg };
}
export const mitigate = (def: number, attackerLevel: number) => 1 - def / (def + 200 + attackerLevel * 8);
export const canEquip = (cls: string, stage: number, level: number, defId: string): string | null => {
  const d = ITEM[defId], c = CLASS[cls]; if (!d || d.type !== 'equip') return '장착할 수 없는 물건입니다'; if (level < d.level) return `레벨 ${d.level}부터 착용할 수 있습니다`;
  if (d.classId && d.classId !== cls) return `${CLASS[d.classId].name} 전용 장비입니다`;
  const novice = cls === 'novice'; if (d.slot === 'weapon' && d.weapon !== c.weapon) return `${c.name}은(는) 다룰 수 없는 무기입니다`;
  if (d.armor && d.armor !== 'any' && d.armor !== c.armor && !(novice && d.level < 10)) return `${c.name}에게 맞지 않는 방어구입니다`;
  const cap = novice ? 2 : c.stages[Math.max(0, stage - 1)].maxGearTier; if ((d.tier ?? 1) > cap) return `다음 전직을 마쳐야 다룰 수 있는 등급입니다`; return null;
};
export const enhanceInfo = (plus: number, level: number) => ({ rate: plus < 3 ? 1 : Math.max(0.12, 1 - (plus - 2) * 0.075), gold: Math.round((50 + level * 12) * (1 + plus * 0.6)), dust: 1 + plus, essence: plus >= 7 ? plus - 6 : 0 });
