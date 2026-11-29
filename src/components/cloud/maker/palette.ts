// The cloud maker's palettes: what color each sheet of a cloud is, from one
// color and a rule for getting the others from it.
//
// The site's own clouds are the first rule, one hue: the front sheet is the
// group's color and the ones behind it go off toward paper white (FADE in
// liftoff/clouds.ts). The other rules are the color wheel's: the sheets behind
// take hues a set turn from the front one's, and still go off toward paper
// white the further back they are, so any palette reads as sheets of cut paper
// standing one behind another.

import { apart, mix, turn } from "./color";

export type Scheme = "mono" | "analogous" | "complementary" | "split" | "triadic" | "tetradic";

export const SCHEMES: readonly Scheme[] = [
  "mono",
  "analogous",
  "complementary",
  "split",
  "triadic",
  "tetradic",
];

// How far round the wheel each sheet's hue is from the front one's, front to
// back, in degrees. A cloud with more sheets than turns starts over.
const TURNS: Record<Exclude<Scheme, "analogous">, readonly number[]> = {
  mono: [0],
  complementary: [0, 180],
  split: [0, 150, 210],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
};

// Neighbors on the wheel: the sheets step evenly from the front one's hue to
// one this far round at the back, or less far on a cloud of few sheets.
const NEIGHBORS = 64;
const NEIGHBOR_STEP = 32;

/** What a cloud stands in front of. */
export type Ground = "sky" | "field" | "paper" | "signal";

export const GROUNDS: readonly Ground[] = ["sky", "field", "paper", "signal"];

// Each ground by day and by night, as in src/app/site.css. The paper is the
// second paper there (--paper-2), a shade off the page's own, so the stage
// reads as a sheet lying on the page (maker.module.css).
const BEHIND: Record<Ground, readonly [string, string]> = {
  sky: ["#2a5cf0", "#2550d8"],
  field: ["#14864a", "#127a43"],
  paper: ["#e7e3d9", "#151a2c"],
  signal: ["#eeb111", "#eeb111"],
};

export const PAPER = "#f1eee6";
/** How far the site's own clouds fade at the back (FADE in liftoff/clouds.ts). */
export const SITE_FADE = 0.58;
// The site's middle sheet fades 0.3 where its back one fades 0.58, a little
// more than half as far. Bending the way back by this much gives a cloud of
// three sheets exactly those two, and any other number the same curve.
const BEND = Math.log(0.3 / SITE_FADE) / Math.log(0.5);

export function behind(ground: Ground, night: boolean): string {
  return BEHIND[ground][night ? 1 : 0];
}

// A color goes off into paper white. Paper white itself, or anything as pale,
// goes off into what's behind it, as the site's white clouds do.
const PALE = 0.07;
const farOf = (color: string, ground: string) => (apart(color, PAPER) < PALE ? ground : PAPER);

export interface Paint {
  /** The front sheet's color. */
  base: string;
  scheme: Scheme;
  /** How far the back sheet goes off toward paper white, 0 to 1. */
  fade: number;
  /** Sheets given a color by hand, front to back. Null leaves one to the rule. */
  pins: readonly (string | null)[];
}

/** The hue each sheet takes before it fades, front to back. */
export function hues(base: string, scheme: Scheme, layers: number): string[] {
  return Array.from({ length: layers }, (_, j) => {
    if (scheme === "analogous") {
      const far = Math.min(NEIGHBORS, NEIGHBOR_STEP * (layers - 1));
      return turn(base, layers > 1 ? (far * j) / (layers - 1) : 0);
    }
    const turns = TURNS[scheme];
    return turn(base, turns[j % turns.length]);
  });
}

/**
 * The color of each of a cloud's sheets, back to front, on a ground. A sheet
 * pinned to a color is that color as it is.
 */
export function sheetColors(paint: Paint, layers: number, ground: string): string[] {
  const made = hues(paint.base, paint.scheme, layers).map((hue, j) => {
    const pin = paint.pins[j];
    if (pin) return pin.toLowerCase();
    const back = layers > 1 ? (j / (layers - 1)) ** BEND : 0;
    return mix(hue, farOf(hue, ground), paint.fade * back);
  });
  return made.reverse();
}
