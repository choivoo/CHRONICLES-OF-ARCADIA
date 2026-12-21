import type { QuestDef } from '../../shared/types.ts';
import { QUEST, QUESTS } from '../../shared/data/quests.ts';
import { MAP, MAPS } from '../../shared/data/maps.ts';
import { BOSS } from '../../shared/data/monsters.ts';
import { NPC } from '../../shared/data/world.ts';
import { complete, whyNot } from '../../shared/rules.ts';
import { G, rules } from './net.ts';
/** 의뢰를 지도·주민과 이어 주는 표시용 계산. 판정은 서버가 한다 */
export const givesHere = (q: QuestDef, npc: string) => q.rewards.advance ? NPC[npc].role === '스승' : q.giver === npc;
export const active = () => Object.entries(G.me?.quests ?? {}).map(([id, p]) => ({ q: QUEST[id], n: p.n })).filter(e => e.q);
export const available = () => QUESTS.filter(q => !whyNot(rules(), q));
/** 전직은 선택지가 많아 의뢰 목록 대신 전직 창에서 고른다 */
export const listed = (q: QuestDef) => !(q.rewards.advance && q.stage === 1 && !CHOSEN(q));
const CHOSEN = (q: QuestDef) => !!G.me?.quests[q.id];
export const mark = (npc: string, free: QuestDef[]): '' | '!' | '?' => active().some(({ q, n }) => complete(q, n) && givesHere(q, npc)) ? '?' : free.some(q => givesHere(q, npc) && (listed(q) || G.me?.cls === 'novice')) ? '!' : '';
const mobMaps = (id: string) => MAPS.filter(m => m.spawns.some(s => s.mob === id || s.mob.replace('elite', 'mob') === id)).map(m => m.id);
export function targetMaps(q: QuestDef, n: number[]): string[] {
  if (complete(q, n)) { if (q.rewards.advance) { const near = MAPS.filter(m => m.npcs.some(x => NPC[x.id].role === '스승') && G.me!.visited.includes(m.id)); return near.length ? [near.some(m => m.id === G.map) ? G.map : near.at(-1)!.id] : [q.map]; } return q.giver ? [q.map] : []; }
  const out = new Set<string>(); q.objectives.forEach((o, i) => { if (n[i] >= o.count) return; const t = o.target; if (o.type === 'kill') mobMaps(t).forEach(m => out.add(m)); else if (o.type === 'killT') MAPS.filter(m => String(m.territory) === t && m.spawns.length && m.cat === 'field').forEach(m => out.add(m.id)); else if (o.type === 'boss') out.add(BOSS[t]?.map); else if (['visit', 'secret', 'dungeon', 'map'].includes(o.type) && MAP[t]) out.add(t); else if (o.type === 'collect') { const e = /^(?:tro|mat)_(\d+)_(\d+)/.exec(t); if (e && t.startsWith('tro')) mobMaps(`mob_${e[1]}_${e[2]}`).forEach(m => out.add(m)); else if (e) MAPS.filter(m => m.territory === +e[1] && m.cat === 'field').forEach(m => out.add(m.id)); } });
  return [...out].filter(Boolean);
}
/** 한 걸음 앞 포털을 고르는 길 찾기. 아직 모르는 숨은 길은 쓰지 않는다 */
export function route(from: string, to: string): string[] | null {
  const prev = new Map<string, string>([[from, '']]); const q = [from]; while (q.length) { const a = q.shift()!; if (a === to) { const p = [a]; while (prev.get(p[0])) p.unshift(prev.get(p[0])!); return p; } for (const e of MAP[a].portals) if (!prev.has(e.to) && (!e.hidden || G.me?.visited.includes(e.to) || e.to === to)) { prev.set(e.to, a); q.push(e.to); } } return null;
}
let pinned = ''; export const pin = { get: () => pinned && G.me?.quests[pinned] ? pinned : '', set: (id: string) => { pinned = pinned === id ? '' : id; } };
export const tracked = () => { const a = active(); const p = a.find(e => e.q.id === pin.get()); return p ? [p, ...a.filter(e => e !== p)] : a.sort((x, y) => +(y.q.cat === '본편') - +(x.q.cat === '본편')); };
/** 안내 화살표가 가리킬 다음 지도 */
let goal = ''; export const goTo = (m: string) => { goal = m; };
export function guide(): { to: string; next: string } | null {
  if (!G.me?.visited || !G.map) return null; let maps: string[] = []; if (goal === G.map) goal = ''; if (goal) maps = [goal]; else { const t = tracked()[0]; if (!t) return null; maps = targetMaps(t.q, t.n); }
  if (!maps.length || maps.includes(G.map)) return null; let best: string[] | null = null; for (const m of maps) { const r = route(G.map, m); if (r && (!best || r.length < best.length)) best = r; } return best && best.length > 1 ? { to: best.at(-1)!, next: best[1] } : null;
}
