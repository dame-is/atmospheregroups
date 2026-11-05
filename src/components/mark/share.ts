// A mark fits in a link: its spec, packed into the URL's hash. The hash
// never reaches a server, which suits a static site. Anything read back from
// a link is checked field by field before it's used.

import {
  BGS,
  CASES,
  CUSTOM_MAX,
  DEFAULT_MARK,
  EFFECTS,
  FONT_IDS,
  type FontId,
  font,
  isHex,
  type MarkSpec,
  NAME_MAX,
  PLACES,
  SHAPE_IDS,
  TEXT_MODES,
} from "./spec";

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeMark(s: MarkSpec) {
  return toBase64Url(
    JSON.stringify([
      1,
      s.name,
      s.text,
      s.custom,
      s.font,
      s.weight,
      s.italic ? 1 : 0,
      s.textCase,
      s.textSize,
      s.effect,
      s.ring ? 1 : 0,
      s.shape,
      s.place,
      s.shapeSize,
      s.rotate,
      s.bg,
      s.colors.bg,
      s.colors.bg2,
      s.colors.shape,
      s.colors.ink,
      s.seed,
    ]),
  );
}

function oneOf<T extends string>(list: readonly T[], v: unknown, fallback: T): T {
  return list.includes(v as T) ? (v as T) : fallback;
}

function num(v: unknown, lo: number, hi: number, fallback: number) {
  return typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
}

function str(v: unknown, max: number, fallback: string) {
  return typeof v === "string" ? v.slice(0, max) : fallback;
}

export function decodeMark(packed: string): MarkSpec | null {
  let a: unknown;
  try {
    a = JSON.parse(fromBase64Url(packed));
  } catch {
    return null;
  }
  if (!Array.isArray(a) || a[0] !== 1 || a.length < 21) return null;
  const d = DEFAULT_MARK;
  const fontId: FontId = oneOf(FONT_IDS, a[4], d.font);
  const weights = font(fontId).weights;
  const weight = weights.includes(a[5]) ? (a[5] as number) : weights[weights.length - 1];
  const color = (v: unknown, fallback: string) => (isHex(v) ? v.toLowerCase() : fallback);
  return {
    name: str(a[1], NAME_MAX, d.name),
    text: oneOf(TEXT_MODES, a[2], d.text),
    custom: str(a[3], CUSTOM_MAX, ""),
    font: fontId,
    weight,
    italic: a[6] === 1 && Boolean(font(fontId).italic),
    textCase: oneOf(CASES, a[7], d.textCase),
    textSize: num(a[8], 0.5, 1.3, 1),
    effect: oneOf(EFFECTS, a[9], d.effect),
    ring: a[10] === 1,
    shape: oneOf(SHAPE_IDS, a[11], d.shape),
    place: oneOf(PLACES, a[12], d.place),
    shapeSize: num(a[13], 0.4, 1.6, 1),
    rotate: Math.round(num(a[14], 0, 359, 0)),
    bg: oneOf(BGS, a[15], d.bg),
    colors: {
      bg: color(a[16], d.colors.bg),
      bg2: color(a[17], d.colors.bg2),
      shape: color(a[18], d.colors.shape),
      ink: color(a[19], d.colors.ink),
    },
    seed: Math.round(num(a[20], 0, 1_000_000, 7)),
  };
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_-]+/g, "-")
      .slice(0, 40) || "group"
  );
}
