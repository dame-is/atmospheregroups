// Rolling the dice on a mark. A roll changes some sections and leaves the
// rest alone, so a group can keep the colors it loves and try new shapes. A
// few rules of thumb keep random marks readable: busy backgrounds go behind
// a solid shape, text gets a color it can be read on, and so on.

import {
  type BgId,
  BUSY_BGS,
  contrast,
  type Effect,
  FONT_IDS,
  font,
  type MarkSpec,
  mix,
  PALETTES,
  type Palette,
  type Place,
  type ShapeId,
  type TextCase,
  type TextMode,
} from "./spec";

export type Section = "colors" | "type" | "shape" | "background";
export const SECTIONS: Section[] = ["type", "colors", "shape", "background"];

type Rand = () => number;

export function rng(seed: number): Rand {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function freshSeed() {
  return Math.floor(Math.random() * 1_000_000);
}

function pick<T>(r: Rand, items: readonly T[]): T {
  return items[Math.floor(r() * items.length)];
}

function weighted<T>(r: Rand, items: [T, number][]): T {
  const total = items.reduce((n, [, w]) => n + w, 0);
  let at = r() * total;
  for (const [item, w] of items) {
    at -= w;
    if (at <= 0) return item;
  }
  return items[items.length - 1][0];
}

const between = (r: Rand, lo: number, hi: number) => Math.round((lo + r() * (hi - lo)) * 100) / 100;

/* Shape ------------------------------------------------------------------------ */

const POOL: Record<Place, ShapeId[]> = {
  center: [
    "circle",
    "burst",
    "flower",
    "blob",
    "hexagon",
    "square",
    "star",
    "clover",
    "heart",
    "cloud",
    "drop",
    "ring",
    "diamond",
    "book",
    "triangle",
  ],
  rise: ["circle", "arch", "burst", "flower", "star", "hexagon", "triangle", "blob", "cloud"],
  corner: ["circle", "burst", "flower", "star", "ring", "blob", "spark", "arch", "moon", "hexagon"],
  above: [
    "star",
    "heart",
    "spark",
    "bolt",
    "moon",
    "leaf",
    "book",
    "flower",
    "clover",
    "drop",
    "cloud",
    "burst",
    "plus",
    "smile",
  ],
  tile: [
    "star",
    "heart",
    "spark",
    "circle",
    "plus",
    "leaf",
    "moon",
    "flower",
    "bolt",
    "drop",
    "clover",
    "diamond",
    "wave",
    "smile",
    "triangle",
  ],
};

const SPINNY: ShapeId[] = ["star", "burst", "spark", "flower", "clover", "plus", "hexagon", "wave"];

const SIZE: Record<Place, [number, number]> = {
  center: [0.86, 1.06],
  rise: [0.95, 1.3],
  corner: [0.85, 1.25],
  above: [0.8, 1.25],
  tile: [0.7, 1.4],
};

function rollShape(s: MarkSpec, r: Rand): MarkSpec {
  const place = weighted<Place>(r, [
    ["center", 5],
    ["rise", 2],
    ["corner", 2],
    ["above", 2],
    ["tile", 2],
  ]);
  const shape: ShapeId = place === "center" && r() < 0.08 ? "none" : pick(r, POOL[place]);
  const [lo, hi] = SIZE[place];
  let rotate = 0;
  if (SPINNY.includes(shape)) {
    rotate =
      place === "center" || place === "above"
        ? Math.round((r() * 2 - 1) * 10)
        : Math.round(r() * 36) * 5;
  } else if (place === "corner") {
    rotate = Math.round((r() * 2 - 1) * 20);
  }
  return {
    ...s,
    place,
    shape,
    shapeSize: between(r, lo, hi),
    rotate: (rotate + 360) % 360,
    seed: Math.floor(r() * 1_000_000),
  };
}

/* Background ------------------------------------------------------------------- */

const BG_WEIGHTS: Record<Place, [BgId, number][]> = {
  center: [
    ["solid", 3],
    ["rays", 2],
    ["stripes", 2],
    ["dots", 2],
    ["checks", 1],
    ["rings", 2],
    ["confetti", 2],
    ["gradient", 2],
    ["split", 1],
    ["grid", 1],
  ],
  rise: [
    ["solid", 3],
    ["gradient", 2],
    ["rays", 2],
    ["rings", 2],
    ["horizon", 1],
    ["grid", 1],
    ["dots", 1],
  ],
  corner: [
    ["solid", 3],
    ["gradient", 2],
    ["split", 1],
    ["dots", 2],
    ["grid", 1],
    ["confetti", 1],
    ["stripes", 1],
  ],
  above: [
    ["solid", 3],
    ["gradient", 2],
    ["horizon", 1],
    ["split", 1],
    ["dots", 1],
    ["grid", 1],
    ["confetti", 1],
  ],
  tile: [
    ["solid", 4],
    ["gradient", 3],
    ["horizon", 1],
  ],
};

function rollBackground(s: MarkSpec, r: Rand): MarkSpec {
  const place = s.shape === "none" ? "center" : s.place;
  return { ...s, bg: weighted(r, BG_WEIGHTS[place]) };
}

/* Type -------------------------------------------------------------------------- */

function rollType(s: MarkSpec, r: Rand): MarkSpec {
  const id = pick(r, FONT_IDS);
  const def = font(id);
  const heaviest = def.weights[def.weights.length - 1];
  const weight = r() < 0.65 ? heaviest : pick(r, def.weights);
  let text: TextMode = s.text;
  if (text !== "custom" || !s.custom.trim()) {
    const modes: [TextMode, number][] = [["initials", 6]];
    if (s.name.trim().length <= 28) modes.push(["name", 3]);
    if (s.shape !== "none" && s.place !== "tile") modes.push(["none", 1]);
    text = weighted(r, modes);
  }
  const textCase = weighted<TextCase>(
    r,
    text === "initials"
      ? [
          ["upper", 6],
          ["lower", 2],
        ]
      : [
          ["upper", 5],
          ["asis", 3],
          ["lower", 2],
        ],
  );
  const onBusy =
    s.place === "tile" ||
    (!(s.place === "center" && s.shape !== "none") && BUSY_BGS.includes(s.bg));
  const effect = weighted<Effect>(
    r,
    onBusy
      ? [
          ["outline", 5],
          ["shadow", 3],
          ["plain", 1],
        ]
      : [
          ["plain", 6],
          ["shadow", 3],
          ["outline", 1],
        ],
  );
  const ringable = (s.place === "center" || s.place === "above") && text !== "name";
  return {
    ...s,
    text,
    font: id,
    weight,
    italic: Boolean(def.italic) && r() < 0.3,
    textCase,
    textSize: between(r, 0.9, 1.1),
    effect,
    ring: ringable && r() < 0.15,
  };
}

/* Colors ------------------------------------------------------------------------ */

// Pick a text color that reads on whatever the text sits on.
export function fixInk(s: MarkSpec, palette?: Palette): MarkSpec {
  const onShape = s.place === "center" && s.shape !== "none";
  const behind = onShape ? s.colors.shape : s.colors.bg;
  if (contrast(s.colors.ink, behind) >= 3.2) return s;
  const pool = [
    ...(palette ? [palette.ink, palette.bg, palette.shape] : [s.colors.bg, s.colors.shape]),
    "#ffffff",
    "#141414",
  ].filter((c) => c !== behind);
  const good = pool.find((c) => contrast(c, behind) >= 3.2);
  const best = good ?? pool.sort((a, b) => contrast(b, behind) - contrast(a, behind))[0];
  return { ...s, colors: { ...s.colors, ink: best } };
}

export function applyPalette(s: MarkSpec, p: Palette): MarkSpec {
  return fixInk({ ...s, colors: { bg: p.bg, bg2: p.bg2, shape: p.shape, ink: p.ink } }, p);
}

function rollColors(s: MarkSpec, r: Rand): MarkSpec {
  const p = pick(r, PALETTES);
  const how = weighted(r, [
    ["as is", 11],
    ["swap ground", 4],
    ["swap ink", 3],
    ["dark", 2],
  ] as [string, number][]);
  let colors = { bg: p.bg, bg2: p.bg2, shape: p.shape, ink: p.ink };
  if (how === "swap ground") {
    colors = { bg: p.shape, bg2: mix(p.shape, p.ink, 0.1), shape: p.bg, ink: p.ink };
  } else if (how === "swap ink") {
    colors = { ...colors, shape: p.ink, ink: p.shape };
  } else if (how === "dark") {
    colors = { bg: p.ink, bg2: mix(p.ink, p.bg, 0.14), shape: p.bg, ink: p.shape };
  }
  return fixInk({ ...s, colors }, p);
}

/* Rolling ------------------------------------------------------------------------ */

// Re-roll the named sections. Order matters: the background and the text
// follow from where the shape is, and colors are fixed up last.
export function roll(s: MarkSpec, seed: number, sections: Section[]): MarkSpec {
  const r = rng(seed);
  let next = s;
  if (sections.includes("shape")) next = rollShape(next, r);
  if (sections.includes("background")) next = rollBackground(next, r);
  if (sections.includes("type")) next = rollType(next, r);
  if (sections.includes("colors")) next = rollColors(next, r);
  else if (sections.length) next = fixInk(next);
  return next;
}

// A spread of neighbors: each changes one or two sections of the current
// mark, and the last is a wild card.
const PLAN: Section[][] = [
  ["colors"],
  ["shape"],
  ["type"],
  ["background", "colors"],
  ["colors"],
  ["shape", "background"],
  ["type", "colors"],
  ["shape", "background", "type", "colors"],
];

export function variations(s: MarkSpec, seed: number, keep: Section[], count = 8): MarkSpec[] {
  const open = SECTIONS.filter((x) => !keep.includes(x));
  return Array.from({ length: count }, (_, i) => {
    const want = PLAN[i % PLAN.length].filter((x) => open.includes(x));
    const sections = want.length ? want : open.length ? open : ["colors" as Section];
    return roll(s, seed * 97 + i * 1013, sections);
  });
}
