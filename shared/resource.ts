import type { ActiveSkill, ResourceKind } from './types.ts';
/** 직업 자원 엔진: 서버가 판정하고 클라이언트는 표시만 한다 */
export interface Res { v: number; last: number; lock: number; beat: number }
export interface ResCtx { now: number; hpPct: number; still: boolean; gain: number; save: number; combat: boolean }
export const RES_MAX: Record<ResourceKind, number> = { combo: 10, rage: 100, heat: 100, mana: 160, focus: 100, energy: 80, soul: 100, ammo: 8, charge: 5, balance: 100, blood: 100, rhythm: 8, sigil: 5, faith: 100 };
export const newRes = (k: ResourceKind): Res => ({ v: ['mana', 'focus', 'energy', 'ammo', 'charge'].includes(k) ? RES_MAX[k] : k === 'soul' || k === 'faith' || k === 'rage' ? 40 : 0, last: 0, lock: 0, beat: 0 });
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const support = (s: ActiveSkill) => ['heal', 'shield', 'buff'].includes(s.kind);

export function costOf(k: ResourceKind, s: ActiveSkill, save = 0): number {
  const c = s.cost * (1 - save / 100);
  switch (k) { case 'combo': case 'rhythm': case 'sigil': return 0; case 'rage': return c * 0.6; case 'soul': return c * 0.6; case 'energy': return c * 0.8; case 'faith': return support(s) ? 0 : c * 0.6; case 'ammo': return s.ultimate ? 4 : 1; case 'charge': return s.ultimate ? 3 : 1; case 'blood': return c * 0.25; default: return c; }
}
export function canCast(k: ResourceKind, r: Res, s: ActiveSkill, x: ResCtx): string | null {
  if (r.lock > x.now) return k === 'heat' ? '과열되어 식히는 중입니다' : '재장전 중입니다';
  if (k === 'blood') return x.hpPct * 100 <= costOf(k, s, x.save) + 2 ? '생명력이 부족합니다' : null;
  if (['combo', 'rhythm', 'sigil', 'heat', 'balance'].includes(k)) return null;
  return r.v < costOf(k, s, x.save) ? '자원이 부족합니다' : null;
}
/** 시전: 자원을 소모하고 피해 배율과 생명력 소모(%)를 돌려준다. sigils = 대상에게 쌓인 각인 수 */
export function cast(k: ResourceKind, r: Res, s: ActiveSkill, x: ResCtx, comboTrait = 0): { mul: number; hpCost: number; support: number } {
  const cost = costOf(k, s, x.save); let mul = 1, hpCost = 0, sup = 1; const fin = s.mods.includes('fin');
  switch (k) {
    case 'combo': if (fin) { mul = 1 + r.v * 0.15 * (1 + comboTrait / 100); r.v = 0; } break;
    case 'rage': mul = 1 + 0.3 * r.v / 100; r.v -= cost; break;
    case 'heat': if (r.v >= 70) mul = 1.25; r.v += cost; if (r.v >= 100) { r.v = 100; r.lock = x.now + 3000; } break;
    case 'ammo': r.v -= cost; if (r.v <= 0) { r.v = 0; r.lock = x.now + 1500; } break;
    case 'balance': { mul = Math.abs(r.v) < 35 ? 1.3 : Math.abs(r.v) >= 100 ? 0.8 : 1; const side = s.slot % 2 ? 1 : -1; r.v = clamp(r.v + side * (15 + cost), -100, 100); break; }
    case 'blood': hpCost = cost; mul = 1 + 0.4 * (1 - x.hpPct); break;
    case 'rhythm': { const d = x.now - r.last; r.beat = d >= 500 && d <= 1500 ? Math.min(8, r.beat + 1) : 0; r.v = r.beat; mul = 1 + r.beat * 0.06; if (fin) { mul += r.beat * 0.1; r.beat = 0; r.v = 0; } break; }
    case 'faith': sup = 1 + r.v / 200; if (support(s)) r.v = clamp(r.v + 12 * x.gain, 0, 100); else r.v -= cost; break;
    default: r.v -= cost;
  }
  if (fin && !['combo', 'rhythm', 'sigil'].includes(k)) mul *= 1.2;
  r.last = x.now; r.v = k === 'balance' ? r.v : Math.max(0, r.v); return { mul, hpCost, support: sup };
}
export function onHit(k: ResourceKind, r: Res, basic: boolean, gain: number) { const m = RES_MAX[k]; if (k === 'combo') r.v = Math.min(m, r.v + gain); if (k === 'rage') r.v = Math.min(m, r.v + (basic ? 8 : 3) * gain); if (k === 'soul') r.v = Math.min(m, r.v + (basic ? 5 : 2) * gain); if (k === 'mana' && basic) r.v = Math.min(m, r.v + 2 * gain); }
export function onHurt(k: ResourceKind, r: Res, gain: number) { if (k === 'rage') r.v = Math.min(100, r.v + 8 * gain); }
export function onKill(k: ResourceKind, r: Res, gain: number) { if (k === 'soul') r.v = Math.min(100, r.v + 25 * gain); }
export function tick(k: ResourceKind, r: Res, dt: number, x: ResCtx) {
  const m = RES_MAX[k], g = x.gain;
  switch (k) {
    case 'mana': r.v = Math.min(m, r.v + m * 0.05 * dt * g); break; case 'energy': r.v = Math.min(m, r.v + 18 * dt * g); break; case 'focus': r.v = Math.min(m, r.v + (x.still ? 30 : 8) * dt * g); break;
    case 'rage': if (!x.combat) r.v = Math.max(20, r.v - 6 * dt); else r.v = Math.min(m, r.v + 1.5 * dt); break; case 'faith': r.v = Math.min(m, r.v + 5 * dt * g); break; case 'soul': if (r.v < 20) r.v = Math.min(20, r.v + 3 * dt); break;
    case 'heat': if (r.lock && r.lock <= x.now) { r.lock = 0; r.v = 0; } else if (!r.lock) r.v = Math.max(0, r.v - 12 * dt * g); break;
    case 'ammo': if (r.lock && r.lock <= x.now) { r.lock = 0; r.v = m; } else if (!r.lock && x.now - r.last > 3000) r.v = m; break;
    case 'charge': r.v = Math.min(m, r.v + dt / 2.5 * g); break; case 'balance': r.v += -Math.sign(r.v) * Math.min(Math.abs(r.v), 6 * dt * g); break;
    case 'combo': if (x.now - r.last > 8000) r.v = Math.max(0, r.v - 2 * dt); break; case 'rhythm': if (x.now - r.last > 1500) { r.v = 0; r.beat = 0; } break;
  }
}
