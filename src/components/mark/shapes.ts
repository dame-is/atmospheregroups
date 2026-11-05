// The shapes a mark can use, each drawn in a 100 by 100 box centered on
// (50, 50). Plain path data, so they scale, rotate and tile, and export as
// they are.

export const SHAPE_IDS = [
  "none",
  "circle",
  "ring",
  "square",
  "diamond",
  "triangle",
  "hexagon",
  "arch",
  "star",
  "burst",
  "spark",
  "flower",
  "clover",
  "heart",
  "moon",
  "bolt",
  "leaf",
  "drop",
  "plus",
  "wave",
  "book",
  "cloud",
  "smile",
  "blob",
] as const;

export type ShapeId = (typeof SHAPE_IDS)[number];

export const SHAPE_LABEL: Record<ShapeId, string> = {
  none: "No shape",
  circle: "Circle",
  ring: "Ring",
  square: "Square",
  diamond: "Diamond",
  triangle: "Triangle",
  hexagon: "Hexagon",
  arch: "Arch",
  star: "Star",
  burst: "Burst",
  spark: "Spark",
  flower: "Flower",
  clover: "Clover",
  heart: "Heart",
  moon: "Moon",
  bolt: "Bolt",
  leaf: "Leaf",
  drop: "Drop",
  plus: "Plus",
  wave: "Wave",
  book: "Book",
  cloud: "Cloud",
  smile: "Smile",
  blob: "Blob",
};

const r = (n: number) => Math.round(n * 100) / 100;

function circle(cx: number, cy: number, rad: number, reverse = false) {
  const sweep = reverse ? 0 : 1;
  return `M${r(cx - rad)} ${r(cy)}a${r(rad)} ${r(rad)} 0 1 ${sweep} ${r(rad * 2)} 0a${r(rad)} ${r(rad)} 0 1 ${sweep} ${r(-rad * 2)} 0Z`;
}

function polygon(points: [number, number][]) {
  return `${points.map(([x, y], i) => `${i ? "L" : "M"}${r(x)} ${r(y)}`).join("")}Z`;
}

function star(points: number, outer: number, inner: number, turn = -90) {
  const pts: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? inner : outer;
    const a = ((turn + (i * 180) / points) * Math.PI) / 180;
    pts.push([50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad]);
  }
  return polygon(pts);
}

function regular(sides: number, rad: number, turn = -90) {
  const pts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const a = ((turn + (i * 360) / sides) * Math.PI) / 180;
    pts.push([50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad]);
  }
  return polygon(pts);
}

function petals(count: number, ring: number, size: number, core: number) {
  let d = circle(50, 50, core);
  for (let i = 0; i < count; i++) {
    const a = ((-90 + (i * 360) / count) * Math.PI) / 180;
    d += circle(50 + Math.cos(a) * ring, 50 + Math.sin(a) * ring, size);
  }
  return d;
}

// A crescent: the part of one circle a second circle doesn't cover.
function crescent() {
  const [ax, ay, ar] = [50, 50, 47];
  const [bx, by, br] = [67, 35, 37];
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.hypot(dx, dy);
  const a = (ar * ar - br * br + d * d) / (2 * d);
  const h = Math.sqrt(ar * ar - a * a);
  const mx = ax + (a * dx) / d;
  const my = ay + (a * dy) / d;
  const p1 = [mx + (h * dy) / d, my - (h * dx) / d];
  const p2 = [mx - (h * dy) / d, my + (h * dx) / d];
  return `M${r(p1[0])} ${r(p1[1])}A${ar} ${ar} 0 1 0 ${r(p2[0])} ${r(p2[1])}A${br} ${br} 0 0 1 ${r(p1[0])} ${r(p1[1])}Z`;
}

function wave() {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = i * 2.5;
    const y = 38 + 13 * Math.sin((x / 100) * Math.PI * 4);
    top.push(`${i ? "L" : "M"}${r(x)} ${r(y)}`);
    bottom.unshift(`L${r(x)} ${r(y + 24)}`);
  }
  return `${top.join("")}${bottom.join("")}Z`;
}

// A pebble, different for every seed: a smooth loop through wobbly radii.
function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function blob(seed: number) {
  const rand = rng(seed * 7919 + 17);
  const n = 7;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = ((i / n) * 360 - 90) * (Math.PI / 180);
    const rad = 38 + rand() * 12;
    pts.push([50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad]);
  }
  // Catmull-Rom through the points, as cubic curves.
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
  }
  return `${d}Z`;
}

interface ShapeDef {
  d: string;
  evenodd?: boolean;
}

const FIXED: Record<Exclude<ShapeId, "blob" | "none">, ShapeDef> = {
  circle: { d: circle(50, 50, 50) },
  ring: { d: circle(50, 50, 50) + circle(50, 50, 29), evenodd: true },
  square: {
    d: "M16 0H84A16 16 0 0 1 100 16V84A16 16 0 0 1 84 100H16A16 16 0 0 1 0 84V16A16 16 0 0 1 16 0Z",
  },
  diamond: {
    d: polygon([
      [50, 0],
      [100, 50],
      [50, 100],
      [0, 50],
    ]),
  },
  triangle: {
    d: "M50 4C53 4 55 6 57 9L98 84C101 90 98 96 91 96H9C2 96-1 90 2 84L43 9C45 6 47 4 50 4Z",
  },
  hexagon: { d: regular(6, 51, 0) },
  arch: { d: "M4 100V50A46 46 0 0 1 96 50V100H70V50A20 20 0 0 0 30 50V100Z" },
  star: { d: star(5, 52, 22) },
  burst: { d: star(16, 50, 41) },
  spark: { d: "M50 0C53 37 63 47 100 50C63 53 53 63 50 100C47 63 37 53 0 50C37 47 47 37 50 0Z" },
  flower: { d: petals(6, 28, 22, 26) },
  clover: { d: petals(4, 24, 26, 20) },
  heart: {
    d: "M50 94C21 73 0 55 0 32C0 15 13 4 28 4C38 4 46 10 50 18C54 10 62 4 72 4C87 4 100 15 100 32C100 55 79 73 50 94Z",
  },
  moon: { d: crescent() },
  bolt: { d: "M60 0 18 58H46L38 100 82 40H54L60 0Z" },
  leaf: {
    d: "M50 0C84 20 96 60 50 100C4 60 16 20 50 0ZM48.8 24V92H51.2V24Z",
    evenodd: true,
  },
  drop: { d: "M50 0C50 0 86 40 86 63A36 36 0 0 1 14 63C14 40 50 0 50 0Z" },
  plus: { d: "M37 0H63V37H100V63H63V100H37V63H0V37H37Z" },
  wave: { d: wave() },
  book: {
    d: "M50 20C38 10 20 8 3 13V85C20 80 38 82 50 92C62 82 80 80 97 85V13C80 8 62 10 50 20ZM48.6 23V88H51.4V23Z",
    evenodd: true,
  },
  cloud: {
    d: `${circle(30, 60, 22)}${circle(52, 44, 28)}${circle(74, 60, 22)}M30 60H74V82H30Z`,
  },
  smile: {
    d: `${circle(50, 50, 50)}${circle(34, 40, 7)}${circle(66, 40, 7)}M28 58C33 76 67 76 72 58C64 65 36 65 28 58Z`,
    evenodd: true,
  },
};

export function shapePath(id: ShapeId, seed: number): ShapeDef | null {
  if (id === "none") return null;
  if (id === "blob") return { d: blob(seed) };
  return FIXED[id];
}
