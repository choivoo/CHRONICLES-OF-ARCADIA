import type { MapDef } from './types.ts';
export const TILE = 32, GRAVITY = 1500, JUMP_V = 575, RUN = 175, CLIMB = 130, MAX_FALL = 720, HALF = 9, STEP = 1 / 30;
export const IN = { left: 1, right: 2, up: 4, down: 8, jump: 16 } as const;
export interface Body { x: number; y: number; vx: number; vy: number; ground: boolean; climb: boolean; drop: number; face: 1 | -1; jumpHeld: boolean; fell?: boolean }
export const newBody = (x: number, y: number): Body => ({ x, y, vx: 0, vy: 0, ground: false, climb: false, drop: 0, face: 1, jumpHeld: false });
export const groundTop = (m: MapDef, c: number) => { const r = m.ground[Math.max(0, Math.min(m.cols - 1, c))]; return r >= m.rows ? Infinity : r * TILE; };

/** 클라이언트 예측과 서버 판정이 함께 쓰는 유일한 이동 규칙 */
export function stepBody(m: MapDef, b: Body, input: number, speed = 1, dt = STEP): Body {
  const L = !!(input & IN.left), R = !!(input & IN.right), U = !!(input & IN.up), D = !!(input & IN.down), J = !!(input & IN.jump);
  const jumpPress = J && !b.jumpHeld; b.jumpHeld = J; b.fell = false; if (b.drop > 0) b.drop -= dt;
  const dir = (R ? 1 : 0) - (L ? 1 : 0); if (dir) b.face = dir as 1 | -1;
  const lad = m.ladders.find(l => Math.abs(l.c * TILE + 16 - b.x) < 14 && b.y > l.r0 * TILE - 2 && b.y <= l.r1 * TILE + 2);
  if (!b.climb && lad && ((U && b.y > l0(lad) + 2) || (D && b.y < lad.r1 * TILE - 2))) { b.climb = true; b.x = lad.c * TILE + 16; b.vx = b.vy = 0; b.ground = false; }
  if (b.climb) {
    if (!lad) b.climb = false;
    else if (jumpPress) { b.climb = false; b.vy = -JUMP_V * 0.6; b.vx = dir * RUN; b.drop = 0.15; }
    else {
      b.vy = 0; b.vx = 0; b.y += ((D ? 1 : 0) - (U ? 1 : 0)) * CLIMB * dt;
      if (b.y <= l0(lad)) { b.y = l0(lad); b.climb = false; b.ground = true; }
      else if (b.y >= lad.r1 * TILE) { b.y = lad.r1 * TILE; b.climb = false; b.ground = true; }
      return b;
    }
  }
  const want = dir * RUN * speed; const acc = b.ground ? 0.45 : 0.22; b.vx += (want - b.vx) * acc; if (Math.abs(b.vx) < 2) b.vx = 0;
  if (jumpPress && b.ground) {
    if (D && onPlat(m, b)) { b.drop = 0.25; b.ground = false; b.y += 2; } else { b.vy = -JUMP_V; b.ground = false; }
  }
  b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * dt);
  moveX(m, b, b.vx * dt);
  const py = b.y; b.y += b.vy * dt; b.ground = false;
  if (b.vy >= 0) {
    let best = Infinity;
    for (let c = Math.floor((b.x - HALF) / TILE); c <= Math.floor((b.x + HALF) / TILE); c++) { const t = groundTop(m, c); if (py <= t + 6 && b.y >= t && t < best) best = t; }
    if (b.drop <= 0) for (const p of m.plats) { const t = p.r * TILE; if (py <= t + 1 && b.y >= t && t < best && b.x + HALF > p.c * TILE && b.x - HALF < (p.c + p.w) * TILE) best = t; }
    if (best < Infinity) { b.y = best; b.vy = 0; b.ground = true; }
  }
  if (b.y > m.rows * TILE + 80) b.fell = true;
  return b;
}
const l0 = (l: { r0: number }) => l.r0 * TILE;
const onPlat = (m: MapDef, b: Body) => m.plats.some(p => Math.abs(p.r * TILE - b.y) < 3 && b.x + HALF > p.c * TILE && b.x - HALF < (p.c + p.w) * TILE);
/** 벽(더 높은 지면)을 넘지 못하게 가로로 움직인다. 돌진·밀치기에도 사용 */
export function moveX(m: MapDef, b: { x: number; y: number }, dx: number) {
  const n = Math.max(1, Math.ceil(Math.abs(dx) / 12)); const s = dx / n;
  for (let i = 0; i < n; i++) {
    const nx = Math.max(HALF + 2, Math.min(m.cols * TILE - HALF - 2, b.x + s)); const edge = Math.floor((nx + Math.sign(s) * HALF) / TILE);
    if (groundTop(m, edge) < b.y - 4) return false; b.x = nx;
  }
  return true;
}
/** x 위치에서 y 이하(아래쪽)의 첫 발판 */
export function floorBelow(m: MapDef, x: number, y: number) {
  let t = groundTop(m, Math.floor(x / TILE)); if (t < y - 4) t = Math.min(t, y);
  for (const p of m.plats) { const pt = p.r * TILE; if (pt >= y - 4 && pt < t && x >= p.c * TILE && x <= (p.c + p.w) * TILE) t = pt; } return t;
}
