// A group's mark: a square picture for its account, the one every app shows
// as the group's avatar (the published group views carry it as `avatar`).
// A mark is described by a small spec, so it can be drawn at any size,
// randomized, shared in a link and exported. Everything here runs in the
// browser; nothing is uploaded.

import { SHAPE_IDS, type ShapeId } from "./shapes";

export type { ShapeId } from "./shapes";

/* Type ----------------------------------------------------------------------- */

export interface FontDef {
  label: string;
  // The CSS variable next/font sets, with a fallback.
  css: string;
  vars: string;
  weights: number[];
  italic?: boolean;
}

export const FONTS = {
  fraunces: {
    label: "Fraunces",
    vars: "--mk-fraunces",
    css: "var(--mk-fraunces), Georgia, serif",
    weights: [400, 700, 900],
    italic: true,
  },
  dmserif: {
    label: "DM Serif",
    vars: "--mk-dmserif",
    css: "var(--mk-dmserif), Georgia, serif",
    weights: [400],
    italic: true,
  },
  instrument: {
    label: "Instrument Serif",
    vars: "--font-instrument-serif",
    css: "var(--font-instrument-serif), Georgia, serif",
    weights: [400],
    italic: true,
  },
  bricolage: {
    label: "Bricolage",
    vars: "--mk-bricolage",
    css: "var(--mk-bricolage), system-ui, sans-serif",
    weights: [400, 600, 800],
  },
  geist: {
    label: "Geist",
    vars: "--font-geist",
    css: "var(--font-geist), system-ui, sans-serif",
    weights: [400, 600, 900],
  },
  syne: {
    label: "Syne",
    vars: "--mk-syne",
    css: "var(--mk-syne), system-ui, sans-serif",
    weights: [500, 700, 800],
  },
  unbounded: {
    label: "Unbounded",
    vars: "--mk-unbounded",
    css: "var(--mk-unbounded), system-ui, sans-serif",
    weights: [400, 700, 900],
  },
  shoulders: {
    label: "Big Shoulders",
    vars: "--mk-shoulders",
    css: "var(--mk-shoulders), Impact, sans-serif",
    weights: [500, 700, 900],
  },
  bungee: {
    label: "Bungee",
    vars: "--mk-bungee",
    css: "var(--mk-bungee), Impact, sans-serif",
    weights: [400],
  },
  bagel: {
    label: "Bagel",
    vars: "--mk-bagel",
    css: "var(--mk-bagel), system-ui, sans-serif",
    weights: [400],
  },
  shrikhand: {
    label: "Shrikhand",
    vars: "--mk-shrikhand",
    css: "var(--mk-shrikhand), Georgia, serif",
    weights: [400],
  },
  marker: {
    label: "Marker",
    vars: "--mk-marker",
    css: "var(--mk-marker), cursive",
    weights: [400],
  },
  pixel: {
    label: "Pixelify",
    vars: "--mk-pixel",
    css: "var(--mk-pixel), monospace",
    weights: [400, 700],
  },
  mono: {
    label: "Geist Mono",
    vars: "--font-geist-mono",
    css: "var(--font-geist-mono), monospace",
    weights: [400, 700],
  },
} satisfies Record<string, FontDef>;

export type FontId = keyof typeof FONTS;
export const FONT_IDS = Object.keys(FONTS) as FontId[];

export function font(id: FontId): FontDef {
  return FONTS[id];
}

export const WEIGHT_LABEL: Record<number, string> = {
  400: "Regular",
  500: "Medium",
  600: "Semibold",
  700: "Bold",
  800: "Heavy",
  900: "Black",
};

/* The rest of the vocabulary -------------------------------------------------- */

export const TEXT_MODES = ["initials", "name", "custom", "none"] as const;
export type TextMode = (typeof TEXT_MODES)[number];

export const CASES = ["upper", "asis", "lower"] as const;
export type TextCase = (typeof CASES)[number];

export const EFFECTS = ["plain", "shadow", "outline"] as const;
export type Effect = (typeof EFFECTS)[number];

// Where the shape sits: behind the text, rising from the bottom edge,
// oversized in a corner, small above the text, or repeated all over.
export const PLACES = ["center", "rise", "corner", "above", "tile"] as const;
export type Place = (typeof PLACES)[number];

export const PLACE_LABEL: Record<Place, string> = {
  center: "Behind",
  rise: "Rising",
  corner: "Corner",
  above: "Above",
  tile: "Tiled",
};

export const BGS = [
  "solid",
  "gradient",
  "split",
  "horizon",
  "rays",
  "rings",
  "stripes",
  "dots",
  "checks",
  "grid",
  "confetti",
] as const;
export type BgId = (typeof BGS)[number];

export const BG_LABEL: Record<BgId, string> = {
  solid: "Solid",
  gradient: "Fade",
  split: "Split",
  horizon: "Horizon",
  rays: "Rays",
  rings: "Rings",
  stripes: "Stripes",
  dots: "Dots",
  checks: "Checks",
  grid: "Grid",
  confetti: "Confetti",
};

// Patterns busy enough that text over them needs help to read.
export const BUSY_BGS: BgId[] = ["rays", "rings", "stripes", "dots", "checks", "confetti"];

export { SHAPE_IDS };

/* Colors --------------------------------------------------------------------- */

export interface Colors {
  bg: string;
  bg2: string;
  shape: string;
  ink: string;
}

export const COLOR_ROLES: { key: keyof Colors; label: string }[] = [
  { key: "bg", label: "Background" },
  { key: "bg2", label: "Pattern" },
  { key: "shape", label: "Shape" },
  { key: "ink", label: "Text" },
];

export interface Palette extends Colors {
  name: string;
}

export const PALETTES: Palette[] = [
  { name: "Bubblegum", bg: "#ff4f9a", bg2: "#ff7ab4", shape: "#ffe14d", ink: "#2b0b3f" },
  { name: "Tomato", bg: "#ff4b2b", bg2: "#ff7356", shape: "#ffe9c7", ink: "#2a0a05" },
  { name: "Pool", bg: "#19b5fe", bg2: "#5fcbff", shape: "#fff36b", ink: "#062a4d" },
  { name: "Fern", bg: "#1f7a4d", bg2: "#2a9160", shape: "#c6f36b", ink: "#f4ffe0" },
  { name: "Plum", bg: "#4b1d6b", bg2: "#5e2785", shape: "#ff8fd0", ink: "#fff1fb" },
  { name: "Paper", bg: "#f4efe4", bg2: "#e7dfcc", shape: "#e5482f", ink: "#141414" },
  { name: "Night", bg: "#0d1b3d", bg2: "#172b5e", shape: "#ffd166", ink: "#f6f1ff" },
  { name: "Mint", bg: "#b9f3dc", bg2: "#9aeacb", shape: "#ff6f61", ink: "#0b3b2e" },
  { name: "Sunflower", bg: "#ffc928", bg2: "#ffd65c", shape: "#2b2bd9", ink: "#1a1033" },
  { name: "Clay", bg: "#c8553d", bg2: "#d66c55", shape: "#f2d0a4", ink: "#2c1810" },
  { name: "Lilac", bg: "#c9b6ff", bg2: "#b8a0ff", shape: "#ff5c39", ink: "#1f0f4d" },
  { name: "Electric", bg: "#2f2bff", bg2: "#4a47ff", shape: "#00e0a8", ink: "#ffffff" },
  { name: "Campfire", bg: "#10302a", bg2: "#173f37", shape: "#ff9f43", ink: "#fdf4e3" },
  { name: "Reef", bg: "#ff7f6e", bg2: "#ff9787", shape: "#0b6e74", ink: "#ffffff" },
  { name: "Lemonade", bg: "#fff36b", bg2: "#fff79c", shape: "#ff4f9a", ink: "#222222" },
  { name: "Ink", bg: "#121212", bg2: "#262626", shape: "#f2f2f2", ink: "#ff4f4f" },
  { name: "Rose", bg: "#ffd6e0", bg2: "#ffc2d1", shape: "#2e7d4f", ink: "#3a0d1a" },
  { name: "Tide", bg: "#007c7a", bg2: "#00918e", shape: "#ffcf56", ink: "#fff8e6" },
];

const HEX = /^#[0-9a-f]{6}$/i;

export function isHex(s: unknown): s is string {
  return typeof s === "string" && HEX.test(s);
}

function rgb(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(c: number[]) {
  return `#${c
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export function mix(a: string, b: string, t: number) {
  const x = rgb(a);
  const y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG contrast ratio, 1 to 21.
export function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/* The spec ------------------------------------------------------------------- */

export interface MarkSpec {
  name: string;
  text: TextMode;
  custom: string;
  font: FontId;
  weight: number;
  italic: boolean;
  textCase: TextCase;
  textSize: number;
  effect: Effect;
  ring: boolean;
  shape: ShapeId;
  place: Place;
  shapeSize: number;
  rotate: number;
  bg: BgId;
  colors: Colors;
  seed: number;
}

export const NAME_MAX = 48;
export const CUSTOM_MAX = 24;

const SMALL_WORDS = new Set(["the", "a", "an", "of", "and", "&", "for", "at", "in", "on"]);

function words(name: string) {
  return name
    .replace(/[^\p{L}\p{N}'’&\s-]/gu, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
}

// "Austin Run Club" → "ARC". Four words or more keep the first two letters.
export function initials(name: string) {
  const all = words(name);
  const main = all.filter((w) => !SMALL_WORDS.has(w.toLowerCase()));
  const use = main.length ? main : all;
  if (!use.length) return "?";
  const letters = use.map((w) => Array.from(w)[0]);
  return (letters.length > 3 ? letters.slice(0, 2) : letters).join("");
}

// The name broken into one to three lines of similar length.
export function nameLines(name: string): string[] {
  const all = words(name.trim());
  if (!all.length) return ["?"];
  const text = all.join(" ");
  if (text.length <= 9 || all.length === 1) return [text];
  let best: string[] = [text];
  let bestScore = Number.POSITIVE_INFINITY;
  const consider = (lines: string[]) => {
    const longest = Math.max(...lines.map((l) => l.length));
    const score = longest + lines.length * 2.5;
    if (score < bestScore) {
      best = lines;
      bestScore = score;
    }
  };
  for (let i = 1; i < all.length; i++) {
    consider([all.slice(0, i).join(" "), all.slice(i).join(" ")]);
    for (let j = i + 1; j < all.length; j++) {
      consider([all.slice(0, i).join(" "), all.slice(i, j).join(" "), all.slice(j).join(" ")]);
    }
  }
  return best;
}

// The lines of text the mark sets, after the case is applied.
export function markLines(spec: MarkSpec): string[] {
  let lines: string[];
  if (spec.text === "none") return [];
  if (spec.text === "initials") lines = [initials(spec.name)];
  else if (spec.text === "name") lines = nameLines(spec.name);
  else
    lines = spec.custom
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 3);
  if (!lines.length) return [];
  if (spec.textCase === "upper") return lines.map((l) => l.toUpperCase());
  if (spec.textCase === "lower") return lines.map((l) => l.toLowerCase());
  return lines;
}

/* Presets: the made-up groups the site already uses -------------------------- */

const base = {
  custom: "",
  italic: false,
  textCase: "upper" as TextCase,
  textSize: 1,
  effect: "plain" as Effect,
  ring: false,
  shapeSize: 1,
  rotate: 0,
  seed: 7,
};

// The book club's mark is the one the Live group sketch uses.
export const BOOK_CLUB_MARK: MarkSpec = {
  ...base,
  name: "No Boys Book Club",
  text: "custom",
  custom: "nb",
  font: "fraunces",
  weight: 900,
  italic: true,
  textCase: "asis",
  textSize: 1.12,
  effect: "shadow",
  shape: "burst",
  place: "center",
  shapeSize: 1.02,
  rotate: 6,
  bg: "rays",
  colors: { bg: "#ff4f9a", bg2: "#ff6eac", shape: "#ffe14d", ink: "#2b0b3f" },
};

export const PRESETS: MarkSpec[] = [
  BOOK_CLUB_MARK,
  {
    ...base,
    name: "Matchbox Coffee Shop",
    text: "custom",
    custom: "Match\nbox",
    font: "shrikhand",
    weight: 400,
    textCase: "lower",
    textSize: 0.92,
    shape: "circle",
    place: "rise",
    shapeSize: 1.15,
    bg: "solid",
    colors: { bg: "#10302a", bg2: "#173f37", shape: "#ff9f43", ink: "#fdf4e3" },
  },
  {
    ...base,
    name: "Austin Run Club",
    text: "initials",
    font: "unbounded",
    weight: 900,
    textSize: 0.95,
    shape: "arch",
    place: "rise",
    shapeSize: 1.2,
    bg: "stripes",
    colors: { bg: "#ffc928", bg2: "#ffd24d", shape: "#2b2bd9", ink: "#1a1033" },
  },
  {
    ...base,
    name: "Sam's Game Night",
    text: "custom",
    custom: "Game\nnight",
    font: "pixel",
    weight: 700,
    textSize: 1,
    effect: "shadow",
    shape: "star",
    place: "tile",
    shapeSize: 1.1,
    rotate: 15,
    bg: "gradient",
    colors: { bg: "#0d1b3d", bg2: "#2b2160", shape: "#24346d", ink: "#ffd166" },
  },
];

export const DEFAULT_MARK = PRESETS[0];
