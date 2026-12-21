export type Stat = 'str' | 'dex' | 'int' | 'luk' | 'vit';
export type ResourceKind = 'combo' | 'rage' | 'heat' | 'mana' | 'focus' | 'energy' | 'soul' | 'ammo' | 'charge' | 'balance' | 'blood' | 'rhythm' | 'sigil' | 'faith';
export type Element = 'steel' | 'fire' | 'ice' | 'volt' | 'wind' | 'earth' | 'light' | 'dark' | 'spirit' | 'poison' | 'blood' | 'arcane' | 'time' | 'nature' | 'star' | 'void';
export type SkillKind = 'slash' | 'thrust' | 'slam' | 'spin' | 'dash' | 'leap' | 'blink' | 'shot' | 'fan' | 'pierce' | 'homing' | 'chain' | 'beam' | 'rain' | 'nova' | 'trap' | 'field' | 'summon' | 'buff' | 'shield' | 'heal' | 'counter' | 'form' | 'pull' | 'mark';
export type StatusKind = 'burn' | 'freeze' | 'slow' | 'stun' | 'poison' | 'bleed' | 'weak' | 'root' | 'silence';

export interface Box { x: number; y: number; w: number; h: number }
export interface ActiveSkill {
  type: 'active'; id: string; classId: string; stage: 1 | 2 | 3 | 4; slot: number; name: string; unlock: number;
  kind: SkillKind; mods: string[]; hits: number; statuses: StatusKind[]; buffs: string[];
  element: Element; ultimate: boolean; movement: boolean;
  /** 타격당 공격력 배율 */ power: number;
  /** 숙련 1당 배율 증가율 */ scale: number;
  cost: number; cooldown: number; hitbox: Box; targeting: 'forward' | 'self' | 'area' | 'auto' | 'party';
  maxTargets: number; duration: number; anim: 'attack' | 'cast'; vfx: string; sound: string; desc: string; fingerprint: string;
}
export interface PassiveSkill {
  type: 'passive'; id: string; classId: string; stage: 1 | 2 | 3 | 4; slot: number; name: string; unlock: number;
  trait: string; value: number; scale: number; desc: string; fingerprint: string;
}
export type Skill = ActiveSkill | PassiveSkill;
export interface Look { head: string; outfit: string; main: string; accent: string; hair: string }
export interface StageDef {
  id: string; classId: string; stage: 1 | 2 | 3 | 4; name: string; level: number; skills: string[];
  bonus: Partial<Record<Stat, number>> & { hp: number };
  /** 이 단계에서 새로 열리는 전투 규칙 */ mechanic: string;
  /** 착용 가능 장비 등급 상한 */ maxGearTier: number; quest: string; trial: string; visual: string;
}
export interface ClassDef {
  id: string; no: number; name: string; family: string; hidden: boolean; lore: string; weapon: string; armor: 'heavy' | 'light' | 'cloth';
  primary: Stat; secondary: Stat; role: string; resource: ResourceKind; resourceName: string; element: Element; look: Look;
  stages: StageDef[]; skills: Skill[]; basic: { ranged: boolean; range: number; power: number; interval: number };
  secret?: { type: string; target: string; count: number; hint: string }; trial?: string;
}
export interface MapPortal { id: string; c: number; r: number; to: string; toPortal: string; hidden?: boolean }
export interface MapDef {
  id: string; no: number; name: string; territory: number; cat: MapCat; level: [number, number]; cols: number; rows: number;
  /** 열마다 지면 시작 행. rows 이상이면 낭떠러지 */ ground: number[];
  plats: { c: number; r: number; w: number }[]; ladders: { c: number; r0: number; r1: number }[];
  spawns: { mob: string; c: number; r: number; range: number }[]; npcs: { id: string; c: number; r: number }[];
  portals: MapPortal[]; props: { k: string; c: number; r: number }[]; tileset: string; layers: string[]; bgm: string;
  secret?: { c: number; r: number; text: string }; bosses: string[]; budget: { mobs: number; props: number }; layout: string; instance: boolean;
}
export type MapCat = 'town' | 'village' | 'field' | 'dungeon' | 'boss' | 'secret' | 'story' | 'challenge';
export interface MonsterDef {
  id: string; name: string; territory: number; level: number; plan: string; ai: string; element: Element; elite: boolean;
  hp: number; atk: number; def: number; speed: number; exp: number; gold: number; w: number; h: number; hue: string; accent: string; drops: string[];
}
export interface BossDef extends MonsterDef { title: string; phases: string[][]; tier: 'field' | 'dungeon' | 'main' | 'challenge'; map: string; lore: string }
export type EquipSlot = 'weapon' | 'head' | 'body' | 'gloves' | 'boots' | 'cape' | 'ring' | 'amulet';
export interface ItemDef {
  id: string; name: string; type: 'equip' | 'use' | 'mat'; level: number; rarity: number; price: number; desc: string;
  slot?: EquipSlot; weapon?: string; armor?: 'heavy' | 'light' | 'cloth' | 'any'; tier?: number; atk?: number; def?: number; hp?: number;
  stats?: Partial<Record<Stat, number>>; set?: string; classId?: string; use?: { hp?: number; mp?: number; buff?: string; town?: boolean; rez?: boolean };
  icon: string; source: string;
}
export interface Recipe { id: string; result: string; count: number; mats: [string, number][]; gold: number; level: number }
export interface Objective { type: string; target: string; count: number; text: string }
export interface QuestDef {
  id: string; cat: string; title: string; level: number; prereq: string[]; classId?: string; stage?: number;
  giver: string; map: string; start: string[]; end: string[]; objectives: Objective[];
  rewards: { exp: number; gold: number; items?: [string, number][]; rep?: [string, number][]; advance?: string; unlock?: string; sp?: number };
  repeat?: 'daily' | 'weekly'; guild?: boolean; party?: boolean; hidden?: boolean;
  choices?: { id: string; text: string; reply: string; rep: [string, number][] }[]; failure: string;
}
export interface NpcDef { id: string; name: string; role: string; territory: number; map: string; look: Look; lines: string[] }
export interface ItemInst { uid: string; def: string; n: number; plus: number; dur: number }
