// Color for the cloud maker: mixing two colors the way the site's clouds do,
// and turning a color's hue while it keeps its lightness and strength, which
// is what the palettes are made by (palette.ts).
//
// A hue is turned in OKLCH (Björn Ottosson's OKLab, as lightness, chroma and
// hue), where a quarter turn of mustard is a green about as light and as
// strong as the mustard was. Turned in HSL it would come out much darker.

export type Rgb = [number, number, number];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** A six-digit hex color as its red, green and blue, 0 to 255. */
export function rgbOf(hex: string): Rgb {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb;
}

export function hexOf(rgb: Rgb): string {
  return `#${rgb
    .map((v) =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** Whether it's a color the maker can take: #rrggbb. */
export function isHex(text: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(text);
}

/** One color part of the way to another, as the site's clouds fade. */
export function mix(from: string, to: string, t: number): string {
  const a = rgbOf(from);
  const b = rgbOf(to);
  return hexOf(a.map((v, i) => v + (b[i] - v) * t) as Rgb);
}

interface Lch {
  l: number;
  c: number;
  h: number;
}

const toLinear = (v: number) => {
  const u = v / 255;
  return u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (u: number) => (u <= 0.0031308 ? u * 12.92 : 1.055 * u ** (1 / 2.4) - 0.055);

function lchOf(hex: string): Lch {
  const [r, g, b] = rgbOf(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}

// Linear red, green and blue. Outside 0 to 1, the screen can't show it.
function linearOf({ l: L, c, h }: Lch): Rgb {
  const A = c * Math.cos((h * Math.PI) / 180);
  const B = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const shows = (rgb: Rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

// The color as hex. One too strong for the screen at its lightness is let
// down, halving the way each time, to the strongest that shows.
function hexOfLch(lch: Lch): string {
  let rgb = linearOf(lch);
  if (!shows(rgb)) {
    let lo = 0;
    let hi = lch.c;
    for (let i = 0; i < 18; i++) {
      const c = (lo + hi) / 2;
      if (shows(linearOf({ ...lch, c }))) lo = c;
      else hi = c;
    }
    rgb = linearOf({ ...lch, c: lo });
  }
  return hexOf(rgb.map((v) => fromLinear(clamp(v)) * 255) as Rgb);
}

/** The color with its hue turned so many degrees. */
export function turn(hex: string, degrees: number): string {
  if (!degrees) return hex.toLowerCase();
  const lch = lchOf(hex);
  // A grey has no hue to turn.
  if (lch.c < 0.004) return hex.toLowerCase();
  return hexOfLch({ ...lch, h: lch.h + degrees });
}

/** How light a color looks, 0 for black to 1 for white. */
export function lightness(hex: string): number {
  return lchOf(hex).l;
}

/** How far apart two colors look, about 0 to 1. */
export function apart(a: string, b: string): number {
  const p = lchOf(a);
  const q = lchOf(b);
  const rad = Math.PI / 180;
  return Math.hypot(
    p.l - q.l,
    p.c * Math.cos(p.h * rad) - q.c * Math.cos(q.h * rad),
    p.c * Math.sin(p.h * rad) - q.c * Math.sin(q.h * rad),
  );
}
