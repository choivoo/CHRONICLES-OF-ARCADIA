import type { QuestDef } from './types.ts';
import { CLASS } from './data/classes/index.ts';
/** 서버 판정과 클라이언트 표시가 함께 쓰는 순수 규칙 */
export interface HasState { s: { level: number; cls: string; stage: number; quests: Record<string, { n: number[] }>; done: Record<string, number>; counters: Record<string, number>; visited: string[]; secrets: string[]; bosses: string[]; unlocked: string[]; stageOf: Record<string, number> } }
export const secretKey = (s: { type: string; target: string }) => s.target ? `${s.type}.${s.target}` : s.type;
export const secretMet = (p: HasState, cls: string) => { const s = CLASS[cls].secret; return !!s && (p.s.counters[secretKey(s)] ?? 0) >= s.count; };
const KST = 9 * 3600e3; export const period = (r: 'daily' | 'weekly', now = Date.now()) => { const d = Math.floor((now + KST) / 864e5); return r === 'daily' ? d : Math.floor((d + 3) / 7); };
export const isDone = (p: HasState, q: QuestDef) => q.repeat ? p.s.done[q.id] === period(q.repeat) : q.id in p.s.done;
export function whyNot(p: HasState, q: QuestDef): string | null {
  if (q.guild) return '길드 창에서 받는 의뢰입니다'; if (p.s.quests[q.id]) return '이미 진행 중입니다'; if (isDone(p, q)) return '이미 마친 의뢰입니다'; if (p.s.level < q.level) return `레벨 ${q.level}부터 받을 수 있습니다`; if (q.prereq.some(r => !(r in p.s.done))) return '앞선 의뢰를 먼저 마쳐야 합니다';
  if (q.cat === '비전' && !secretMet(p, q.classId!)) return '아직 드러나지 않은 이야기입니다'; if (q.rewards.advance) {
    if (q.stage === 1) { if (CLASS[q.classId!].hidden ? !p.s.unlocked.includes(q.classId!) : p.s.cls !== 'novice') return '지금은 선택할 수 없는 길입니다'; if (p.s.stageOf[q.classId!]) return '이미 익힌 직업입니다'; }
    else if (p.s.cls !== q.classId || p.s.stage !== q.stage! - 1) return '지금 직업의 다음 전직이 아닙니다';
  } return null;
}
export function regionPct(p: HasState, t: number) { const pre = (id: string) => Math.floor((+id.slice(1) - 1) / 10) + 1 === t; const maps = p.s.visited.filter(pre).length, sec = p.s.secrets.filter(pre).length, bs = p.s.bosses.filter(b => +b.slice(1, 3) === t).length; return Math.round(maps * 6 + sec * 10 + bs * 6); }
export const complete = (q: QuestDef, n: number[]) => q.objectives.every((o, i) => n[i] >= o.count);
