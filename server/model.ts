import type { BossDef, EquipSlot, ItemInst, MapDef, MonsterDef, StatusKind } from '../shared/types.ts';
import type { Body } from '../shared/physics.ts';
import type { Res } from '../shared/resource.ts';
import type { Derived } from '../shared/formulas.ts';

export interface QuestProg { n: number[] }
/** 데이터베이스에 JSON 으로 저장되는 캐릭터 상태 (장비 실물은 items 표) */
export interface CharState {
  level: number; exp: number; gold: number; cls: string; stage: number; sp: number; ranks: Record<string, number>; map: string; x: number; y: number; hp: number; home: string;
  quests: Record<string, QuestProg>; done: Record<string, number>; choices: Record<string, string>; counters: Record<string, number>; visited: string[]; secrets: string[]; bosses: string[];
  rep: Record<string, number>; unlocked: string[]; ach: string[]; friends: string[]; mastery: Record<string, number>; guild: string | null; bar: string[]; stageOf: Record<string, number>;
}
export interface Status { until: number; next: number; dps: number; by?: Player }
export interface Player {
  id: string; account: string; name: string; s: CharState; bag: ItemInst[]; storage: ItemInst[]; equip: Partial<Record<EquipSlot, ItemInst>>;
  send: (m: unknown) => void; online: boolean; lastSeen: number; room: Room | null; body: Body; queue: [number, number][]; ack: number; budget: number; idleTicks: number; warp: number;
  hp: number; d: Derived; res: Res; cds: Record<string, number>; basicAt: number; buffs: Map<string, number>; shield: number; shieldUntil: number; statuses: Map<StatusKind, Status>;
  dead: boolean; invuln: number; combatAt: number; stillAt: number; reviveCd: number; counter: { until: number; power: number; skill: string } | null; form: { until: number; mods: string[] } | null; pets: Pet[]; noHit: number;
  anim: string; animUntil: number; trade: Trade | null; party: Party | null; invites: Map<string, { kind: 'party' | 'guild' | 'trade'; from: string; id: string; until: number }>; hard: boolean; dirty: boolean; look: string; chatAt: number[]; saveDirty: boolean; sent: Record<string, string>; known: Map<string, string>; useAt: number;
}
export interface Pet { id: number; x: number; y: number; until: number; next: number; power: number; mods: string[]; statuses: StatusKind[]; element: string; range: number; skill: string }
export interface Mob {
  id: number; def: MonsterDef; boss?: BossDef; x: number; y: number; homeX: number; homeY: number; minX: number; maxX: number; face: 1 | -1; hp: number; max: number; state: 'idle' | 'chase' | 'wind' | 'dash' | 'hidden' | 'stun' | 'dead'; until: number; next: number; special: number;
  target: Player | null; statuses: Map<StatusKind, Status>; sigil: number; damage: Map<string, number>; respawn: number; minion: boolean; vx: number; phase: number; order: number; enraged: boolean; shield: number; shieldUntil: number; guardUntil: number; spawn?: MapDef['spawns'][number]; scale: number; hop: number; act?: () => void; tauntUntil: number; anim: string;
}
export interface Zone { id: number; x: number; y: number; w: number; h: number; until: number; next: number; every: number; tick: (now: number) => boolean | void; look: string; friendly: boolean }
export interface Drop { id: number; x: number; y: number; def: string; n: number; gold: number; inst?: ItemInst; owners: string[] | null; free: number; until: number }
export interface Room { key: string; map: MapDef; hard: boolean; players: Set<Player>; mobs: Mob[]; zones: Zone[]; drops: Drop[]; later: { at: number; fn: () => void }[]; emptyAt: number; cleared: boolean; fx: unknown[]; instance: boolean }
export interface Party { id: string; leader: string; members: Player[]; loot: 'free' | 'turn'; turn: number }
export interface Trade { id: string; a: Player; b: Player; offer: Record<string, { uids: [string, number][]; gold: number }>; locked: Record<string, boolean>; ok: Record<string, boolean>; busy: boolean }
export type GuildRank = 'master' | 'officer' | 'member';
export type GuildPerm = 'invite' | 'kick' | 'withdraw' | 'notice' | 'quest';
export interface GuildState { level: number; exp: number; gold: number; notice: string; members: Record<string, { name: string; rank: GuildRank; contrib: number }>; perms: Record<GuildRank, GuildPerm[]>; quests: Record<string, QuestProg>; done: Record<string, number> }
export interface Guild { id: string; name: string; s: GuildState; storage: ItemInst[] }
