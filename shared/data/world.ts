import type { Look, NpcDef } from '../types.ts';
import { rng, pick } from '../rng.ts';
import { TERRITORIES } from './territories.ts';
import { mapId } from './monsters.ts';

const ROLES = ['군주', '상인', '대장장이', '창고지기', '스승', '길드관리인', '이야기꾼', '의뢰인', '떠돌이상인'];
export const ROLE_LABEL: Record<string, string> = { 군주: '이야기', 상인: '상점', 대장장이: '제작·강화', 창고지기: '창고', 스승: '전직', 길드관리인: '길드', 이야기꾼: '이야기', 의뢰인: '의뢰', 떠돌이상인: '상점' };
const PEDDLER = ['봇짐장수 가온', '봇짐장수 누리', '봇짐장수 다솜', '봇짐장수 라미', '봇짐장수 마루', '봇짐장수 바론', '봇짐장수 사련', '봇짐장수 아라', '봇짐장수 자온', '봇짐장수 차비', '봇짐장수 타래', '봇짐장수 하솔'];
const HEADS: string[][] = [['crown', 'horncrown', 'gat', 'circlet'], ['cap', 'headband', 'widehat'], ['headband', 'goggles', 'beard'], ['cap', 'hood', 'glasses'], ['topknot', 'gat', 'scholar'], ['feather', 'helm', 'cap'], ['veil', 'monkcap', 'scholar'], ['ribbon', 'nightcap', 'leaf'], ['widehat', 'fur', 'cap']];
const COL = ['#a04a3a', '#3a6a9a', '#6a8a3a', '#8a5a9a', '#b08030', '#3a8a80', '#8a4a5a', '#5a5a8a'];
export const NPCS: NpcDef[] = TERRITORIES.flatMap(t => [...t.npcs, `${PEDDLER[t.no - 1]}|길 위의 가게라 덤이 후합니다. 어디까지 가십니까?`].map((s, i) => {
  const [name, line] = s.split('|'); const r = rng(name); const look: Look = { head: pick(r, HEADS[i]), outfit: ['robe', 'hanbok', 'light', 'hanbok', 'armor', 'coat', 'hanbok', 'light', 'coat'][i], main: pick(r, COL), accent: pick(r, ['#f0e0b0', '#e8c050', '#d8e8f0', '#f0c0c0']), hair: pick(r, ['#2a2020', '#5a3a20', '#c8c8c8', '#8a4a2a']) };
  return { id: `npc_${t.no}_${i + 1}`, name, role: ROLES[i], territory: t.no, map: mapId((t.no - 1) * 10 + (i < 6 ? 1 : 4)), look, lines: [line] };
}));
export const NPC: Record<string, NpcDef> = Object.fromEntries(NPCS.map(n => [n.id, n]));
export const shortName = (n: string) => n.split(' ').at(-1)!;
/** 이야기에서 쓰는 짧은 이름 → NPC (해당 지도에 실제로 서 있는 이만 허용) */
export function npcByShort(short: string, map: string) { return NPCS.find(n => n.map === map && n.name.replace(/ /g, '').endsWith(short)); }
