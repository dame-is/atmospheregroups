// Builds the Atlas map's land at build time: a height field from value noise
// shaped by hand (high country to the north, sea to the east, a river valley,
// a lake), then contour lines by marching squares, smoothed, simplified and
// written as compact SVG path data. Runs in a server component, so the page
// ships plain SVG and none of this code.

import { H, PLOTS, type Pt, RIVER, SUMMIT_NEAR, TOWNS, W } from "./geo";

// Path data is written in half units (integers at twice the map scale) and
// drawn inside a scale(0.5) group, which keeps it short and still precise.
export const PATH_SCALE = 2;

const STEP = 8; // sample spacing in map units
export const SEA = 0.3;
const LAND_STEP = 0.032;
const DEPTHS = [0.27, 0.22, 0.15];

// ---------------------------------------------------------------- noise

function hash(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const u = fade(x - ix);
  const v = fade(y - iy);
  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}

function fbm(x: number, y: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise(x * f + o * 17.3, y * f - o * 9.1, seed + o * 31);
    f *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function gauss(dx: number, dy: number, sx: number, sy: number): number {
  return Math.exp(-((dx * dx) / (2 * sx * sx) + (dy * dy) / (2 * sy * sy)));
}

function distToPolyline(x: number, y: number, pts: Pt[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const ex = ax + t * dx - x;
    const ey = ay + t * dy - y;
    best = Math.min(best, ex * ex + ey * ey);
  }
  return Math.sqrt(best);
}

function inPolygon(x: number, y: number, pts: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// The coast runs from the bottom middle up to the top right corner.
function coastX(y: number): number {
  return 2470 - 0.36 * y + 45 * Math.sin(y / 150);
}

export function elevation(x: number, y: number): number {
  const wx = x + 150 * fbm(x / 700 + 11, y / 700 + 3, 3, 7);
  const wy = y + 150 * fbm(x / 700 - 7, y / 700 + 19, 3, 13);
  const n = fbm(wx / 420, wy / 420, 5, 1);
  // The western plain is flat and tame; the hills roughen toward the north.
  const rough = 0.32 + 0.68 * smoothstep(620, 1150, x);
  let e = 0.45 + 0.34 * n * rough;
  e += 0.5 * gauss(x - 1560, y - 230, 300, 210);
  e += 0.24 * gauss(x - 1960, y - 300, 280, 200);
  e += 0.2 * gauss(x - 1170, y - 320, 260, 190);
  e += 0.14 * gauss(x - 1260, y - 840, 260, 200); // keep the middle dry
  e -= 0.78 * smoothstep(-240, 260, x - coastX(y) + 40 * n);
  e -= 0.44 * gauss(x - 420, y - 1320, 190, 105); // Quiet Lake
  e -= 0.3 * gauss(x - 2000, y - 1400, 150, 95); // Firehose Bay
  const d = distToPolyline(x, y, RIVER);
  e -= 0.07 * Math.exp(-(d * d) / (2 * 55 * 55));
  return e;
}

// The forest field: positive where there are woods.
function woods(x: number, y: number, e: number): number {
  let v = fbm(x / 230 + 40, y / 230 - 12, 4, 99) - 0.14;
  v -= 0.6 * smoothstep(SEA + 0.33, SEA + 0.42, e); // above the tree line
  v -= 0.6 * (1 - smoothstep(SEA + 0.02, SEA + 0.06, e)); // not on the shore
  v -= 0.5 * (1 - smoothstep(780, 980, x)); // the plain is cleared
  for (const t of TOWNS) {
    v -= 0.5 * gauss(x - t.at[0], y - t.at[1], 90, 90);
  }
  for (const p of PLOTS) if (inPolygon(x, y, p.pts)) v -= 1;
  v -= 0.25 * Math.exp(-(distToPolyline(x, y, RIVER) ** 2) / (2 * 30 * 30));
  return v;
}

// ---------------------------------------------------------------- grid

interface Grid {
  nx: number; // samples across, padding included
  ny: number;
  v: Float64Array;
}

// Samples a field on the map with a ring of very low values around it, so
// every contour closes into a loop just outside the map edge. Closed loops
// can be filled, which is how the water and the land tints are drawn.
function sample(f: (x: number, y: number) => number, low: number): Grid {
  const sx = Math.round(W / STEP) + 1;
  const sy = Math.round(H / STEP) + 1;
  const nx = sx + 2;
  const ny = sy + 2;
  const v = new Float64Array(nx * ny).fill(low);
  for (let j = 0; j < sy; j++) {
    for (let i = 0; i < sx; i++) v[(j + 1) * nx + i + 1] = f(i * STEP, j * STEP);
  }
  return { nx, ny, v };
}

const px = (i: number) => (i - 1) * STEP;

// Marching squares for one level. Returns closed loops of points.
function contour(g: Grid, level: number): Pt[][] {
  const { nx, ny, v } = g;
  const pos = new Map<number, Pt>();
  const links = new Map<number, number[]>();
  const hKey = (i: number, j: number) => (j * nx + i) * 2;
  const vKey = (i: number, j: number) => (j * nx + i) * 2 + 1;

  const point = (key: number): void => {
    if (pos.has(key)) return;
    const cell = key >> 1;
    const i = cell % nx;
    const j = (cell - i) / nx;
    const a = v[j * nx + i];
    if (key & 1) {
      const b = v[(j + 1) * nx + i];
      const t = (level - a) / (b - a);
      pos.set(key, [px(i), px(j) + t * STEP]);
    } else {
      const b = v[j * nx + i + 1];
      const t = (level - a) / (b - a);
      pos.set(key, [px(i) + t * STEP, px(j)]);
    }
  };
  const link = (p: number, q: number): void => {
    point(p);
    point(q);
    const lp = links.get(p);
    if (lp) lp.push(q);
    else links.set(p, [q]);
    const lq = links.get(q);
    if (lq) lq.push(p);
    else links.set(q, [p]);
  };

  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const tl = v[j * nx + i];
      const tr = v[j * nx + i + 1];
      const br = v[(j + 1) * nx + i + 1];
      const bl = v[(j + 1) * nx + i];
      const c =
        (tl >= level ? 8 : 0) |
        (tr >= level ? 4 : 0) |
        (br >= level ? 2 : 0) |
        (bl >= level ? 1 : 0);
      if (c === 0 || c === 15) continue;
      const T = hKey(i, j);
      const B = hKey(i, j + 1);
      const L = vKey(i, j);
      const R = vKey(i + 1, j);
      const mid = (tl + tr + br + bl) / 4 >= level;
      switch (c) {
        case 1:
        case 14:
          link(L, B);
          break;
        case 2:
        case 13:
          link(B, R);
          break;
        case 3:
        case 12:
          link(L, R);
          break;
        case 4:
        case 11:
          link(T, R);
          break;
        case 6:
        case 9:
          link(T, B);
          break;
        case 7:
        case 8:
          link(L, T);
          break;
        case 5:
          if (mid) {
            link(L, T);
            link(B, R);
          } else {
            link(T, R);
            link(L, B);
          }
          break;
        case 10:
          if (mid) {
            link(T, R);
            link(L, B);
          } else {
            link(L, T);
            link(B, R);
          }
          break;
      }
    }
  }

  const seen = new Set<number>();
  const loops: Pt[][] = [];
  for (const start of links.keys()) {
    if (seen.has(start)) continue;
    const loop: Pt[] = [];
    let prev = -1;
    let cur = start;
    while (!seen.has(cur)) {
      seen.add(cur);
      loop.push(pos.get(cur) as Pt);
      const next = (links.get(cur) as number[]).find((k) => k !== prev && !seen.has(k));
      if (next === undefined) break;
      prev = cur;
      cur = next;
    }
    if (loop.length > 2) loops.push(loop);
  }
  return loops;
}

// ---------------------------------------------------------------- shaping lines

function chaikin(pts: Pt[], rounds: number): Pt[] {
  let p = pts;
  for (let r = 0; r < rounds; r++) {
    const out: Pt[] = [];
    for (let i = 0; i < p.length; i++) {
      const [ax, ay] = p[i];
      const [bx, by] = p[(i + 1) % p.length];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25]);
      out.push([ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    p = out;
  }
  return p;
}

function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  const t2 = tol * tol;
  while (stack.length) {
    const [a, b] = stack.pop() as [number, number];
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1e-9;
    let best = -1;
    let bestD = t2;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = pts[i];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
      const ex = ax + t * dx - x;
      const ey = ay + t * dy - y;
      const d = ex * ex + ey * ey;
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best > 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

function perimeter(pts: Pt[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    s += Math.hypot(bx - ax, by - ay);
  }
  return s;
}

function shape(loops: Pt[][], minLen: number, tol: number): Pt[][] {
  const out: Pt[][] = [];
  for (const loop of loops) {
    if (perimeter(loop) < minLen) continue;
    const smooth = chaikin(loop, 2);
    smooth.push(smooth[0]);
    const s = simplify(smooth, tol);
    s.pop();
    if (s.length > 2) out.push(s);
  }
  return out;
}

// Writes loops as "M x y l dx dy ... z" in half units.
function encode(loops: Pt[][]): string {
  let d = "";
  for (const loop of loops) {
    let lx = Math.round(loop[0][0] * PATH_SCALE);
    let ly = Math.round(loop[0][1] * PATH_SCALE);
    d += `M${lx} ${ly}l`;
    let first = true;
    for (let i = 1; i < loop.length; i++) {
      const x = Math.round(loop[i][0] * PATH_SCALE);
      const y = Math.round(loop[i][1] * PATH_SCALE);
      const dx = x - lx;
      const dy = y - ly;
      if (dx === 0 && dy === 0) continue;
      d += `${first || dx < 0 ? "" : " "}${dx}${dy < 0 ? "" : " "}${dy}`;
      first = false;
      lx = x;
      ly = y;
    }
    d += "z";
  }
  return d;
}

// A smooth curve through points (Catmull-Rom as cubic Beziers), for roads,
// trails and the river. Plain map units, one decimal.
export function curve(pts: Pt[]): string {
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
  }
  return d;
}

// ---------------------------------------------------------------- the map

export interface Level {
  value: number;
  d: string;
  kind: "depth" | "coast" | "land";
  index: boolean; // every fifth land line is drawn heavier and labeled
  meters: number;
}

export interface ContourLabel {
  x: number;
  y: number;
  angle: number;
  text: string;
  level: number; // index into levels, for the halo color
}

export interface Terrain {
  levels: Level[];
  woods: string;
  mini: string; // a coarse coastline for the minimap
  labels: ContourLabel[];
  spots: { x: number; y: number; m: number }[];
  summit: { x: number; y: number; m: number };
  metersAt: (p: Pt) => number;
}

let cache: Terrain | undefined;

export function buildTerrain(): Terrain {
  if (cache) return cache;
  const height = sample(elevation, -1);

  let max = Number.NEGATIVE_INFINITY;
  for (const x of height.v) max = Math.max(max, x);
  const toMeters = (e: number) => Math.max(0, Math.round(((e - SEA) / (max - SEA)) * 2200));

  const levels: Level[] = [];
  for (const value of DEPTHS.slice().reverse()) {
    levels.push({
      value,
      d: encode(shape(contour(height, value), 60, 0.7)),
      kind: "depth",
      index: false,
      meters: 0,
    });
  }
  let n = 0;
  for (let value = SEA; value < max; value += LAND_STEP) {
    const loops = shape(contour(height, value), n === 0 ? 30 : 46, 0.55);
    if (!loops.length) break;
    levels.push({
      value,
      d: encode(loops),
      kind: n === 0 ? "coast" : "land",
      index: n > 0 && n % 5 === 0,
      meters: toMeters(value),
    });
    n++;
  }

  const forest = sample((x, y) => woods(x, y, elevation(x, y)), -1);
  const woodsD = encode(shape(contour(forest, 0), 80, 1.1));

  const mini = encode(shape(contour(height, SEA), 120, 9));

  // Labels sit on index lines at a few hand-picked spots, on the nearest
  // line, turned to follow it and kept upright.
  const labels: ContourLabel[] = [];
  const spotsFor: Pt[] = [
    [1300, 470],
    [1760, 600],
    [1180, 1180],
    [2050, 330],
    [900, 420],
  ];
  for (const [sx, sy] of spotsFor) {
    let best: { x: number; y: number; angle: number; li: number; d: number } | undefined;
    levels.forEach((lv, li) => {
      if (!lv.index) return;
      for (const loop of contour(height, lv.value)) {
        for (let k = 2; k < loop.length - 2; k++) {
          const [x, y] = loop[k];
          const d = Math.hypot(x - sx, y - sy);
          if (best && d >= best.d) continue;
          const [ax, ay] = loop[k - 2];
          const [bx, by] = loop[k + 2];
          let angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
          if (angle > 90) angle -= 180;
          if (angle < -90) angle += 180;
          best = { x, y, angle, li, d };
        }
      }
    });
    if (best && best.d < 120) {
      labels.push({
        x: best.x,
        y: best.y,
        angle: Math.round(best.angle),
        text: String(levels[best.li].meters),
        level: best.li,
      });
    }
  }

  // The summit: the highest sample near where the peak is meant to be.
  let summit = { x: SUMMIT_NEAR[0], y: SUMMIT_NEAR[1], e: Number.NEGATIVE_INFINITY };
  for (let y = 120; y <= 380; y += 4) {
    for (let x = 1400; x <= 1720; x += 4) {
      const e = elevation(x, y);
      if (e > summit.e) summit = { x, y, e };
    }
  }

  // Spot heights: the high point inside a few windows.
  const spots: { x: number; y: number; m: number }[] = [];
  for (const [x0, y0] of [
    [1880, 220],
    [1060, 260],
    [1480, 1300],
    [700, 1180],
  ] as Pt[]) {
    let top = { x: x0, y: y0, e: Number.NEGATIVE_INFINITY };
    for (let y = y0 - 90; y <= y0 + 90; y += 6) {
      for (let x = x0 - 90; x <= x0 + 90; x += 6) {
        const e = elevation(x, y);
        if (e > top.e) top = { x, y, e };
      }
    }
    if (top.e > SEA) spots.push({ x: top.x, y: top.y, m: toMeters(top.e) });
  }

  cache = {
    levels,
    woods: woodsD,
    mini,
    labels,
    spots,
    summit: { x: summit.x, y: summit.y, m: toMeters(summit.e) },
    metersAt: (p) => toMeters(elevation(p[0], p[1])),
  };
  return cache;
}
