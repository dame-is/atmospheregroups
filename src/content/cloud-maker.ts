// The cloud maker's words and its ready-made palettes
// (src/components/cloud/maker/CloudMaker.tsx, at /cloud/). The page isn't
// linked from anywhere: it's there for whoever finds it.
//
// All of it is a draft for Dame to rewrite: the title, the lede, every label
// and the palettes' names. The first six palettes are the site's own colors,
// the ones Liftoff's groups take once they're out under the sky. The last
// three are made up, to show a palette of more than one hue.

import type { Ground, Scheme } from "@/components/cloud/maker/palette";

export const CLOUD_MAKER = {
  title: "Make a cloud",
  lede: "Every group on this site is drawn as a cloud of cut paper. This one is yours to change.",
  description:
    "Make a cloud like the ones on this site: pick its shape, its layers and its colors.",

  pause: "Pause",
  play: "Play",

  shape: "Shape",
  shuffle: "New shape",
  plumes: "Plumes",
  layers: "Layers",
  size: "Size",
  dot: "Account dot",

  color: "Color",
  presets: "Ready-made",
  base: "Front color",
  pick: "Pick a color",
  scheme: "Palette",
  fade: "Fade toward the back",
  each: "Each layer",
  unpin: "Back to the palette",

  ground: "Behind it",
  grid: "Grid lines",

  distance: "In the distance",
  farCount: "More clouds",
  farOff: "How far off",
  farHaze: "How faded",
  farColor: "Their color",
  farShuffle: "Move them around",
  farClear: "Keep clear of the cloud",
  farRoom: "How much room",

  frame: "Frame",
  zoom: "Zoom in",
  across: "Side to side",
  upDown: "Up and down",
  dragHint: "Or drag the picture to move it.",
  center: "Back to the whole picture",

  save: "Save",
  svg: "Save as SVG",
  png: "Save as PNG",
  whole: "With what's behind it",
  savedWhole: "The whole picture, 1600 by 1600.",
  savedAlone: "The cloud alone, with nothing behind it.",
  reset: "Start over",
  noScript: "Changing the cloud needs JavaScript. This is the one it starts as.",
  file: "cloud",
} as const;

export const SCHEME_NAMES: Record<Scheme, string> = {
  mono: "Monochromatic",
  analogous: "Analogous",
  complementary: "Complementary",
  split: "Split complementary",
  triadic: "Triadic",
  tetradic: "Tetradic",
};

export const GROUND_NAMES: Record<Ground, string> = {
  horizon: "Sky and field",
  sky: "Sky",
  field: "Field",
  paper: "Paper",
  signal: "Mustard",
  ink: "Ink",
  custom: "A color of your own",
};

// Where the cloud is, for the line that says what the picture shows.
const GROUND_SAYS: Record<Ground, string> = {
  horizon: "on the sky, over a strip of field",
  sky: "on the sky",
  field: "on the field",
  paper: "on paper",
  signal: "on mustard",
  ink: "on ink",
  custom: "on a color of your own",
};

/** A layer's name in the list of each layer's color, counted from the front. */
export function layerName(fromFront: number, layers: number): string {
  if (fromFront === 0) return "Front";
  if (fromFront === layers - 1) return "Back";
  return `Layer ${fromFront + 1}`;
}

/** What the picture shows, for anyone who can't see it. `far` is how many
 *  more clouds are in the distance. */
export function cloudSays(plumes: number, layers: number, ground: Ground, far = 0): string {
  const sheets = layers === 1 ? "one layer" : `${layers} layers`;
  const more = far === 1 ? "one smaller cloud" : `${far} smaller clouds`;
  const beyond = far > 0 ? `, with ${more} in the distance` : "";
  return `A cloud of ${plumes} plumes and ${sheets} of cut paper, ${GROUND_SAYS[ground]}${beyond}.`;
}

/** What color the clouds in the distance are. */
export type FarColor = "same" | "paper" | "own";

export const FAR_COLOR_NAMES: Record<FarColor, string> = {
  same: "Like the cloud",
  paper: "Paper white",
  own: "Each its own",
};

/** The colors the clouds in the distance take when each has its own, in turn:
 *  the ones Liftoff's groups take once they're out under the sky. */
export const CLOUD_FAR_OWN: readonly string[] = [
  "#c9b8ff",
  "#93e6bb",
  "#ffa3c9",
  "#f1eee6",
  "#eeb111",
];

export interface CloudPreset {
  name: string;
  /** The front sheet's color. */
  base: string;
  scheme: Scheme;
  /** How far the back sheet goes off toward paper white, 0 to 1. */
  fade: number;
  ground: Ground;
}

export const CLOUD_PRESETS: CloudPreset[] = [
  { name: "Mustard", base: "#eeb111", scheme: "mono", fade: 0.58, ground: "horizon" },
  { name: "Lavender", base: "#c9b8ff", scheme: "mono", fade: 0.58, ground: "horizon" },
  { name: "Mint", base: "#93e6bb", scheme: "mono", fade: 0.58, ground: "horizon" },
  { name: "Pink", base: "#ffa3c9", scheme: "mono", fade: 0.58, ground: "horizon" },
  { name: "Paper", base: "#f1eee6", scheme: "mono", fade: 0.58, ground: "horizon" },
  { name: "Ink", base: "#121211", scheme: "mono", fade: 0.58, ground: "paper" },
  { name: "Sunrise", base: "#ffa3c9", scheme: "analogous", fade: 0.2, ground: "horizon" },
  { name: "Orchard", base: "#eeb111", scheme: "triadic", fade: 0.25, ground: "field" },
  { name: "Dusk", base: "#c9b8ff", scheme: "split", fade: 0.3, ground: "paper" },
];

/** The colors offered for the front sheet, before the picker: the site's own. */
export const CLOUD_SWATCHES: readonly { name: string; color: string }[] = [
  { name: "Mustard", color: "#eeb111" },
  { name: "Lavender", color: "#c9b8ff" },
  { name: "Mint", color: "#93e6bb" },
  { name: "Pink", color: "#ffa3c9" },
  { name: "Paper", color: "#f1eee6" },
  { name: "Ink", color: "#121211" },
];
