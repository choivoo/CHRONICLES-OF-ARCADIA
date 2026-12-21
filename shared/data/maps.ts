import type { MapCat, MapDef, MapPortal } from '../types.ts';
import { TILE } from '../physics.ts';
import { irnd, rng, type Rng } from '../rng.ts';
import { MOB_MAPS, mapId } from './monsters.ts';
import { TERRITORIES, type Territory } from './territories.ts';

type Plat = { c: number; r: number; w: number };
interface Draft { cols: number; rows: number; ground: number[]; plats: Plat[] }
const VOID = 999;
type Layout = (r: Rng) => Draft;
const flat = (cols: number, rows: number, g: number) => ({ cols, rows, ground: Array<number>(cols).fill(g), plats: [] as Plat[] });
/** 폭 a~b 의 구간마다 높이를 바꾸는 지면 */
function steps(d: Draft, r: Rng, a: number, b: number, up: number, lo: number, hi: number, trend = 0) {
  let h = d.ground[0], c = 0;
  while (c < d.cols) { const w = irnd(r, a, b); for (let i = c; i < Math.min(d.cols, c + w); i++) d.ground[i] = h; c += w; h = Math.max(lo, Math.min(hi, h + Math.round((r() * 2 - 1 + trend) * up))); }
}
const row = (d: Draft, r: Rng, y: number, a: number, b: number, gap: number) => { let c = irnd(r, 3, 6); while (c < d.cols - a - 2) { const w = irnd(r, a, b); if (c + w < d.cols - 2) d.plats.push({ c, r: y, w }); c += w + irnd(r, 2, gap); } };
const pits = (d: Draft, r: Rng, every: number, w: number) => { for (let c = irnd(r, 10, 14); c < d.cols - 12; c += irnd(r, every, every + 6)) for (let i = 0; i < w; i++) d.ground[c + i] = VOID; };

export const LAYOUTS: Record<string, Layout> = {
  plaza: r => { const d = flat(76, 20, 16); for (let c = 26; c < 50; c++) d.ground[c] = 15; for (let c = 32; c < 44; c++) d.ground[c] = 14; const q = irnd(r, 5, 11); d.plats.push({ c: q, r: 13, w: 8 }, { c: 68 - q, r: 13, w: 8 }, { c: q + 7, r: 10, w: irnd(r, 5, 8) }, { c: 62 - q, r: 10, w: 7 }, { c: 34, r: irnd(r, 10, 11), w: 8 }); return d; },
  hamlet: r => { const d = flat(64, 18, 14); steps(d, r, 9, 15, 1.4, 12, 15); d.plats.push({ c: irnd(r, 10, 16), r: 10, w: 6 }, { c: irnd(r, 28, 34), r: 9, w: 7 }, { c: irnd(r, 44, 50), r: 10, w: 6 }); return d; },
  rolling: r => { const d = flat(108, 24, 19); steps(d, r, 5, 10, 2, 15, 20); row(d, r, 12, 5, 9, 9); row(d, r, 9, 4, 6, 14); return d; },
  dunes: r => { const d = flat(116, 24, 18); const a = r() * 6, b = 9 + r() * 5; for (let c = 0; c < d.cols; c++) d.ground[c] = Math.round(17 + Math.sin(c / b + a) * 3 + Math.sin(c / 4.3 + a * 2) * 0.8); row(d, r, 11, 3, 5, 12); return d; },
  terrace: r => { const d = flat(92, 34, 30); const dir = r() < 0.5; for (let c = 0; c < d.cols; c++) { const k = dir ? c : d.cols - 1 - c; d.ground[c] = 30 - Math.floor(k / 8) * 2; } for (let i = 0; i < 9; i++) { const c = 5 + i * 9; if (c + 6 < d.cols) d.plats.push({ c, r: Math.max(3, d.ground[c + 2] - irnd(r, 4, 5)), w: irnd(r, 4, 6) }); } return d; },
  cliffs: r => { const d = flat(96, 32, 26); steps(d, r, 9, 16, 5, 14, 28); for (let i = 0; i < 10; i++) { const c = irnd(r, 3, 86); d.plats.push({ c, r: d.ground[c + 2] - irnd(r, 3, 6), w: irnd(r, 4, 7) }); } return d; },
  cavern: r => { const d = flat(90, 30, 25); steps(d, r, 4, 8, 3, 21, 27); for (const y of [18, 14, 10, 6]) row(d, r, y, 6, 14, 6); return d; },
  canals: r => { const d = flat(100, 24, 19); let c = 8; while (c < 92) { const w = irnd(r, 5, 8); for (let i = c; i < c + w && i < 94; i++) d.ground[i] = 21; c += w + irnd(r, 5, 9); } row(d, r, 15, 7, 11, 5); row(d, r, 11, 10, 16, 8); return d; },
  arena: r => { const W = irnd(r, 40, 54); const d = flat(W, 20, 16); const k = irnd(r, 0, 4); const side = irnd(r, 3, 8), sw = irnd(r, 5, 8), sr = irnd(r, 12, 13); const mid = W >> 1;
    if (k !== 1) d.plats.push({ c: side, r: sr, w: sw }, { c: W - side - sw, r: sr, w: sw }); if (k === 1 || k === 2) d.plats.push({ c: mid - 6, r: 12 - (k & 1), w: 12 });
    if (k === 3) for (let c = 0; c < 7; c++) d.ground[c] = d.ground[W - 1 - c] = 14; if (k === 4) for (let c = mid - 6; c < mid + 6; c++) d.ground[c] = 14; if (r() < 0.6) { const w = irnd(r, 4, 9); d.plats.push({ c: mid - (w >> 1), r: irnd(r, 7, 9), w }); } return d; },
  garden: r => { const W = irnd(r, 54, 66); const d = flat(W, 24, 20); const a = irnd(r, 16, 24); for (let c = a; c < a + irnd(r, 12, 20); c++) d.ground[c] = 21; const s = irnd(r, 0, 1), n = irnd(r, 4, 7); for (let i = 0; i < n; i++) d.plats.push({ c: s ? 5 + i * 8 : W - 12 - i * 8, r: 17 - i * 2 + irnd(r, 0, 1), w: irnd(r, 4, 7) }); return d; },
  gauntlet: r => { const d = flat(120, 22, 17); steps(d, r, 6, 9, 2, 14, 18); pits(d, r, 14, 3); row(d, r, 11, 4, 7, 8); return d; },
  treetown: r => { const d = flat(72, 36, 32); for (let i = 0; i < 5; i++) { const y = 28 - i * 4; const o = i % 2 ? 6 : 14; for (let c = o; c < 60; c += 18) d.plats.push({ c, r: y, w: irnd(r, 9, 12) }); } return d; },
  canopy: r => { const d = flat(94, 36, 32); steps(d, r, 6, 12, 1.6, 29, 33); for (const y of [25, 21, 17, 13, 9]) row(d, r, y, 7, 13, 7); return d; },
  roots: r => { const d = flat(86, 34, 29); steps(d, r, 3, 6, 2.6, 25, 31); for (let i = 0; i < 6; i++) { let c = irnd(r, 4, 12), y = 23 - i * 3; while (c < 78) { d.plats.push({ c, r: y + irnd(r, -1, 1), w: irnd(r, 4, 6) }); c += irnd(r, 9, 14); } } return d; },
  islands: r => { const d = flat(110, 30, 22); steps(d, r, 9, 14, 2, 18, 24); pits(d, r, 13, 3); for (let i = 0; i < 14; i++) d.plats.push({ c: 4 + i * 7 + irnd(r, 0, 2), r: irnd(r, 8, 15), w: irnd(r, 3, 6) }); return d; },
  bridges: r => { const d = flat(104, 26, 21); let c = 10; while (c < 90) { const w = irnd(r, 8, 12); for (let i = c; i < c + w && i < 96; i++) d.ground[i] = VOID; d.plats.push({ c: c - 1, r: 21, w: Math.min(w, 96 - c) + 2 }); c += w + irnd(r, 6, 10); } row(d, r, 17, 4, 7, 8); row(d, r, 13, 8, 14, 8); return d; },
  shafts: r => { const d = flat(56, 54, 50); steps(d, r, 5, 9, 1.8, 47, 51); for (let y = 44, i = 0; y > 6; y -= irnd(r, 4, 5), i++) { const hole = irnd(r, 8, 42); d.plats.push({ c: 3, r: y, w: hole - 5 }, { c: hole + 3, r: y, w: 50 - hole }); } return d; },
  tower: r => { const d = flat(46, 58, 54); for (let y = 51, i = 0; y > 6; y -= 3, i++) { const z = [4, 14, 24, 32, 24, 14][i % 6]; d.plats.push({ c: z + irnd(r, -1, 1), r: y, w: irnd(r, 6, 9) }); } return d; },
  palace: r => { const d = flat(88, 26, 22); for (let c = 0; c < 88; c++) { const k = Math.abs(c - 44); d.ground[c] = k < 10 ? 18 : k < 18 ? 19 : k < 26 ? 20 : k < 32 ? 21 : 22; } d.plats.push({ c: 6, r: 18, w: 10 }, { c: 72, r: 18, w: 10 }, { c: 18, r: 14, w: 9 }, { c: 61, r: 14, w: 9 }, { c: 38, r: irnd(r, 12, 14), w: 12 }); return d; },
  bamboo: r => { const d = flat(102, 30, 25); steps(d, r, 7, 12, 1.5, 23, 27); for (let c = 5; c < 96; c += irnd(r, 6, 9)) { const n = irnd(r, 1, 4); for (let i = 0; i < n; i++) d.plats.push({ c: c + (i % 2), r: 20 - i * 4, w: irnd(r, 3, 5) }); } return d; },
  temple: r => { const d = flat(84, 32, 27); for (let c = 28; c < 56; c++) d.ground[c] = 25; for (const [y, a] of [[21, 8], [17, 14], [13, 20], [9, 26]] as const) { d.plats.push({ c: a, r: y, w: 12 }, { c: 72 - a, r: y, w: 12 }); if (r() < 0.7) d.plats.push({ c: 38, r: y - 1, w: 8 }); } return d; },
  tomb: r => { const d = flat(96, 34, 29); for (let c = 0; c < 96; c++) d.ground[c] = 29 - Math.min(10, Math.floor(Math.max(0, 40 - Math.abs(c - 48)) / 4)); for (const y of [15, 12, 9]) d.plats.push({ c: 48 - (y - 4), r: y, w: (y - 4) * 2 }); for (let i = 0; i < 6; i++) d.plats.push({ c: irnd(r, 3, 12) + (i % 2) * 72, r: 25 - (i >> 1) * 4, w: irnd(r, 5, 8) }); return d; },
  ship: r => { const d = flat(90, 30, 25); for (let c = 18; c < 72; c++) d.ground[c] = c < 26 || c > 64 ? 23 : 24; d.plats.push({ c: 22, r: 19, w: 14 }, { c: 52, r: 19, w: 16 }, { c: 28, r: 15, w: 5 }, { c: 42, r: 13, w: 7 }, { c: 58, r: 14, w: 6 }, { c: 43, r: 8, w: 5 }, { c: 4, r: 20, w: 8 }, { c: 78, r: irnd(r, 19, 21), w: 8 }); return d; },
  ruins: r => { const d = flat(104, 28, 23); steps(d, r, 4, 9, 2.4, 19, 25); for (let i = 0; i < 9; i++) { const c = 4 + i * 11; const h = irnd(r, 1, 3); for (let k = 0; k < h; k++) d.plats.push({ c: c + k, r: 17 - k * 4, w: irnd(r, 5, 8) - k }); } return d; },
  swamp: r => { const d = flat(112, 22, 18); for (let c = 0; c < 112; c++) d.ground[c] = 18 + (Math.sin(c / 3.7 + r() * 0.4) > 0.3 ? 1 : 0); row(d, r, 14, 3, 5, 4); row(d, r, 10, 5, 8, 12); return d; },
  void: r => { const d = flat(72, 40, 34); pits(d, r, 9, 3); for (let i = 0; i < 9; i++) { const y = 30 - i * 3; const n = 3 - (i % 2); for (let k = 0; k < n; k++) d.plats.push({ c: 4 + k * 24 + irnd(r, 0, 6), r: y, w: Math.max(3, 9 - i) }); } return d; },
};

/** 발판끼리 서로 닿을 수 있는지 판정하는 보수적 도약 한계 (행 3칸 / 열 3칸) */
export function surfaces(d: Pick<MapDef, 'cols' | 'rows' | 'ground' | 'plats'>): Plat[] {
  const s: Plat[] = []; for (let c = 0; c < d.cols;) { const g = d.ground[c]; let e = c; while (e < d.cols && d.ground[e] === g) e++; if (g < d.rows) s.push({ c, r: g, w: e - c }); c = e; } return [...s, ...d.plats];
}
const hgap = (a: Plat, b: Plat) => Math.max(0, a.c - (b.c + b.w), b.c - (a.c + a.w));
export function reachable(d: Pick<MapDef, 'cols' | 'rows' | 'ground' | 'plats' | 'ladders'>, from = 0): Set<number> {
  const s = surfaces(d); const seen = new Set([from]); const q = [from];
  const lad = (a: Plat, b: Plat) => d.ladders.some(l => { const on = (p: Plat, r: number) => p.r === r && l.c >= p.c - 1 && l.c <= p.c + p.w; return (on(a, l.r0) && on(b, l.r1)) || (on(a, l.r1) && on(b, l.r0)); });
  while (q.length) { const i = q.pop()!; for (let j = 0; j < s.length; j++) if (!seen.has(j)) { const up = s[i].r - s[j].r; if ((up <= 3 && hgap(s[i], s[j]) <= 3) || lad(s[i], s[j])) { seen.add(j); q.push(j); } } }
  return seen;
}
function connect(d: Draft): MapDef['ladders'] {
  const ladders: MapDef['ladders'] = [];
  for (let guard = 0; guard < 80; guard++) {
    const s = surfaces(d); const ok = reachable({ ...d, ladders }); if (ok.size === s.length) break;
    // 닿지 못하는 발판 중 가장 낮은 것부터 아래 표면으로 사다리를 내린다
    const miss = s.map((p, i) => ({ p, i })).filter(o => !ok.has(o.i)).sort((a, b) => b.p.r - a.p.r); let done = false;
    for (const { p, i } of miss) {
      for (const c of [p.c + (p.w >> 1), p.c, p.c + p.w - 1, p.c - 1, p.c + p.w]) {
        if (c < 1 || c >= d.cols - 1) continue; if (i < s.length - d.plats.length && c >= p.c && c < p.c + p.w) continue;
        if (d.ground[c] < p.r) continue;
        const under = s.map((q, k) => ({ q, k })).filter(o => o.q.r > p.r && c >= o.q.c && c < o.q.c + o.q.w).sort((a, b) => a.q.r - b.q.r)[0];
        if (under && ok.has(under.k)) { ladders.push({ c, r0: p.r, r1: under.q.r }); done = true; break; }
      } if (done) break;
    }
    if (!done) { const bad = miss.find(o => o.i >= s.length - d.plats.length); if (!bad) break; d.plats.splice(d.plats.indexOf(bad.p), 1); }
  }
  return ladders;
}

const TOPO: [number, number, boolean?][][] = [
  [[1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [5, 7], [7, 8], [4, 10], [2, 9, true]],
  [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [2, 6], [5, 7], [7, 8], [3, 10], [5, 9, true]],
  [[1, 4], [4, 2], [2, 3], [3, 5], [1, 10], [2, 6], [3, 7], [7, 8], [3, 9, true]],
  [[1, 2], [2, 3], [3, 1], [3, 4], [4, 5], [4, 6], [5, 7], [6, 8], [1, 10], [5, 9, true]],
];
export const EDGES: { a: number; b: number; hidden: boolean }[] = TERRITORIES.flatMap(t => {
  const o = (t.no - 1) * 10; const e = TOPO[t.topo].map(([a, b, h]) => ({ a: o + a, b: o + b, hidden: !!h })); if (t.no < 12) e.push({ a: o + 5, b: o + 11, hidden: false }); return e;
});
const CATS: MapCat[] = ['town', 'field', 'field', 'village', 'field', 'dungeon', 'dungeon', 'boss', 'secret', 'story'];
export const PROPS: Record<string, string[]> = {
  meadow: ['tree', 'flower', 'bush', 'fence', 'rock', 'windmill'], forest: ['bigtree', 'mushroom', 'bush', 'lantern', 'fern', 'web'], volcano: ['deadtree', 'rock', 'crystal', 'vent', 'anvil', 'bones'], bamboo: ['bamboo', 'maple', 'jangseung', 'stonelamp', 'jar', 'bush'],
  snow: ['pine', 'icecrystal', 'snowman', 'rock', 'lantern', 'stump'], desert: ['cactus', 'palm', 'bones', 'jar', 'obelisk', 'rock'], swamp: ['deadtree', 'reed', 'grave', 'stonelamp', 'totem', 'mushroom'], ruins: ['column', 'gear', 'statue', 'rock', 'vine', 'obelisk'],
  sky: ['windmill', 'cloudbush', 'column', 'flower', 'flag', 'tree'], abyss: ['glowshroom', 'crystal', 'eye', 'bones', 'vine', 'rock'], oblivion: ['lamp', 'deadtree', 'frame', 'clock', 'grave', 'fence'], celestial: ['column', 'startree', 'statue', 'crystal', 'cloudbush', 'flower'],
};

function build(t: Territory, i: number): MapDef {
  const no = (t.no - 1) * 10 + i; const id = mapId(no); const cat: MapCat = i === 10 ? t.special : CATS[i - 1]; const r = rng(`arcadia:${id}`); const layout = t.layouts[i - 1];
  const d = LAYOUTS[layout](r); for (let c = 0; c < 6; c++) { if (d.ground[c] >= d.rows) d.ground[c] = d.ground[6] < d.rows ? d.ground[6] : d.rows - 4; const e = d.cols - 1 - c; if (d.ground[e] >= d.rows) d.ground[e] = d.ground[d.cols - 8] < d.rows ? d.ground[d.cols - 8] : d.rows - 4; }
  d.plats = d.plats.filter(p => { if (p.c < 0 || p.w < 2 || p.c + p.w > d.cols || p.r < 3) return false; for (let c = p.c; c < p.c + p.w; c++) if (d.ground[c] < p.r) return false; return true; })
    .filter((p, k, a) => !a.some((q, m) => m < k && Math.abs(q.r - p.r) < 2 && hgap(p, q) === 0 && p.c < q.c + q.w && q.c < p.c + p.w));
  // 규칙적인 건축형 지도는 지역마다 증축된 발코니로 차이를 둔다
  if (['plaza', 'palace', 'temple'].includes(layout)) for (let k = 0, n = 0; k < 40 && n < 3; k++) { const p = { c: irnd(r, 4, d.cols - 12), r: irnd(r, 6, d.rows - 7), w: irnd(r, 3, 7) }; if (d.ground.slice(p.c, p.c + p.w).every(g => g - p.r >= 3) && !d.plats.some(q => Math.abs(q.r - p.r) < 3 && hgap(p, q) < 2)) { d.plats.push(p); n++; } }
  const ladders = connect(d); const sf = surfaces(d); const usable = (c: number) => d.ground[c] < d.rows && d.ground[c + 1] < d.rows && d.ground[c - 1] < d.rows;
  const near = (c: number) => { for (let k = 0; k < d.cols; k++) for (const s of [c + k, c - k]) if (s > 1 && s < d.cols - 2 && usable(s)) return s; return 3; };
  const links = EDGES.filter(e => e.a === no || e.b === no); const portals: MapPortal[] = links.map((e, k) => {
    const o = e.a === no ? e.b : e.a; const c = near(Math.round(links.length === 1 ? 3 : 3 + (d.cols - 7) * (k / (links.length - 1)))); return { id: `p${o}`, c, r: d.ground[c], to: mapId(o), toPortal: `p${no}`, hidden: e.hidden };
  });
  const free = (c: number) => portals.every(p => Math.abs(p.c - c) > 3);
  const ids = i === 1 ? [1, 2, 3, 4, 5, 6] : i === 4 ? [7, 8, 9] : []; const npcs = ids.map((n, k) => { let c = near(Math.round(d.cols * (0.14 + 0.72 * k / Math.max(1, ids.length - 1)))); while (!free(c) || !usable(c)) c = c + 1 < d.cols - 4 ? c + 1 : 8; return { id: `npc_${t.no}_${n}`, c, r: d.ground[c] }; });
  const mobs = MOB_MAPS[i] ?? []; const spawns: MapDef['spawns'] = [];
  if (mobs.length) { const long = sf.filter(p => p.w >= 4); const total = i === 9 ? 6 : Math.min(26, Math.round(long.reduce((a, p) => a + p.w, 0) / 9));
    for (let k = 0; k < total; k++) { const p = long[Math.floor(k * long.length / total + r() * 0.9) % long.length]; const c = irnd(r, p.c + 1, p.c + p.w - 2); if (portals.some(q => Math.abs(q.c - c) < 5 && q.r === p.r)) continue; spawns.push({ mob: k % 6 === 5 && i !== 9 ? `elite_${t.no}_${mobs[(Math.floor(k / 6) + i*2+1) % mobs.length]}` : `mob_${t.no}_${mobs[k % mobs.length]}`, c, r: p.r, range: Math.max(1, p.w >> 1) }); } }
  const bossOf: Record<number, number> = { 8: 1, 6: 2, 7: 3, 5: 4, 10: 5 }; const kinds = PROPS[t.theme]; const props: MapDef['props'] = [];
  for (let c = 2; c < d.cols - 2; c += irnd(r, 2, 5)) if (usable(c) && free(c)) props.push({ k: kinds[Math.floor(r() * r() * kinds.length)], c, r: d.ground[c] });
  const lv = (n: number) => Math.round(t.level[0] + (t.level[1] - t.level[0]) * n); const band: Record<number, [number, number]> = { 1: [0, 1], 2: [0, 0.25], 3: [0.15, 0.45], 4: [0, 1], 5: [0.35, 0.6], 6: [0.6, 0.85], 7: [0.8, 1], 8: [0.95, 1], 9: [0.5, 1], 10: [0.45, 1] };
  const top = [...sf].sort((a, b) => a.r - b.r)[0]; const theme = i === 6 || i === 7 ? t.theme + '_deep' : t.theme;
  return { id, no, name: t.maps[i - 1], territory: t.no, cat, level: [lv(band[i][0]), lv(band[i][1])], cols: d.cols, rows: d.rows, ground: d.ground, plats: d.plats, ladders, spawns, npcs, portals, props, tileset: theme,
    layers: ['sky', 'far', 'mid', 'near'].map(l => `${t.theme}_${l}`), bgm: `${t.theme}_${cat === 'town' || cat === 'village' ? 'town' : cat === 'boss' ? 'boss' : 'field'}`, secret: i === 9 ? { c: top.c + (top.w >> 1), r: top.r, text: t.secret } : undefined,
    bosses: bossOf[i] ? [`b${String(t.no).padStart(2, '0')}_${bossOf[i]}`] : [], budget: { mobs: 30, props: 70 }, layout, instance: [6, 7, 8, 10].includes(i) };
}
export const MAPS: MapDef[] = TERRITORIES.flatMap(t => Array.from({ length: 10 }, (_, i) => build(t, i + 1)));
export const MAP: Record<string, MapDef> = Object.fromEntries(MAPS.map(m => [m.id, m]));
export const START_MAP = 'm004';
export const px = (c: number) => c * TILE + TILE / 2;
/** 마지막 안전 지점: 첫 포털 앞 */
export const spawnPoint = (m: MapDef, portal?: string) => { const p = m.portals.find(q => q.id === portal) ?? m.portals[0]; return { x: px(p.c), y: p.r * TILE }; };
