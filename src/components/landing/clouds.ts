// The landing page's groups: clouds drawn on a canvas over the picture. They
// are the made-up groups in groups.ts, which began in Orbit, one of the
// explorations for the landing page. Nobody is drawn one by one. A group
// is a cloud of three sheets of cut paper standing on one base: the back
// sheet is its members, the middle one its roles, and the front one, with a
// ringed dot on it, its account. Here they act out the page's statements. In
// the opening, all of them on one canvas, they rise out of the box when it
// bursts, one after another, and float in the sky. In each of the parts the
// page scrolls on to (Parts.tsx) the book club is on its own canvas, alone:
// it holds still, rides along the band of kinds of groups, and moves from one host's
// plot of ground to another's, with other groups standing on hosts further
// off behind it.
//
// The sheets are not stuck together. The two in front sway a little on their
// own, trail behind when the cloud moves, and lean toward a mouse over the
// picture, the front one most, so a cloud has some depth to it.
//
// Held still under "Sociable, durable, and portable.", the book club hovers in place,
// and each of the four things its account holds can be picked out: a sheet,
// the dot or the line round it. The page asks which one is under a point
// (hit) and says which one to pick out (focus). The names of the four are the
// page's own buttons, laid over the canvas where notes() says.
//
// Behind the groups a picture is about, other groups float further off,
// smaller and paler (AROUND): in the opening's sky once the groups are out,
// round the book club held still, and over the band it rides along. They
// give the sky some depth, and the groups in front stand out among them.
//
// No libraries. The page runs the clock and calls step(); this only knows
// where every cloud should be and draws it.

import { GROUPS } from "./groups";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Where things are on the canvas, measured from the page. Each canvas has
// the places for the scenes it shows: the opening its box and sky, and each
// part after it its own room.
export interface Places {
  /** The box while it's shut. The clouds start inside it. */
  box?: Rect;
  /** The open sky over the word, once the groups are out. */
  sky?: Rect;
  /** Where the book club sits under "Sociable, durable, and portable." */
  hold?: Rect;
  /** Round it there: the room the other groups float in further off, and
   *  what they keep clear of besides the book club and its notes. */
  around?: { room: Rect; clear: Rect[] };
  /** The room over the band of kinds of groups, which the book club rides along. */
  ride?: Rect;
  /** Moving day: the room the book club travels through, and the two hosts'
   *  plots it stands on, the one it leaves and the one it lands on. `far`
   *  are the hosts further off, with how near each is (`d`). */
  move?: { room: Rect; from: Rect; to: Rect; far?: (Rect & { d: number })[] };
}

// Moving day, as shares of the part's own play: when the book club leaves
// the first plot, how long it takes to get to the second, and how long its
// hop as it lands lasts. Parts.tsx times the notices it leaves, the type and
// the landing by them too.
export const TRAVEL = { start: 0.3, length: 0.43, hop: 0.078 } as const;

// What is behind a point of the picture, which says how a cloud there is
// drawn. Paper takes ink. The opening's sky and field take the groups' own
// colors: that is where the picture turns from black and white to color. The
// sky and the field of the statements after it take paper. On the doors
// nothing is drawn.
export type Ground = "paper" | "open" | "sky" | "field" | "none";

export interface Beat {
  /** The scene: 0 and 1 are the opening, shut and set free, and 2 to 4 the
   *  parts after it, the book club held still, riding the band, and moving. */
  scene: number;
  /** Whether the box has burst and the clouds are out. */
  released: boolean;
  /** How far the scene's own animation has run, 0 to 1. */
  play: number;
  /** How far through its time moving the scene is, 0 to 1. */
  story: number;
  /** Whether the clocks are stopped: until the typeface is in, and for the
   *  Pause the opening had until 2026-11-25. */
  held: boolean;
  /** How fast the clouds sway, breathe and bob, 1 at full speed. A part slows
   *  it to 0 as it comes to rest. */
  pace?: number;
  groundAt: (y: number) => Ground;
}

interface Options {
  font: string;
  reduced: boolean;
  /** The four things the group's account holds, for the notes on it. */
  notes?: readonly string[];
  /** Only the book club, for a part of its own. */
  single?: boolean;
}

// One bump of a cloud: where it is across, how big, and how high it rides.
// 1 stands on the base, more is higher.
export interface Lobe {
  x: number;
  r: number;
  lift: number;
}

// One of the two sheets in front of the back one: how big it is beside the
// back one, and how far across it stands, as a share of the cloud's width,
// at rest and when it has swelled all it does on its own (`swelled`).
export interface Sheet {
  k: number;
  dx: number;
  swelled: number;
}

// A cloud's shape, in units where its base is at 0 and it is about two wide:
// its lobes, the middle of the box round it, half that box each way, how
// much it covers, and where its two front sheets stand.
interface Shape {
  lobes: Lobe[];
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  area: number;
  sheets: readonly Sheet[];
}

interface Circle {
  x: number;
  y: number;
  r: number;
}

interface Arc extends Circle {
  a0: number;
  a1: number;
}

// A cloud's outline as drawn: an arc of each lobe, and its flat base.
interface Outline {
  arcs: Arc[];
  base: number;
}

/** Where one of the notes on the account goes, measured from the canvas:
 *  `x` where its mark is, `y` its middle, `on` how far it has come on, `lit`
 *  how far it's picked out and `dim` how far another one is. */
export interface Note {
  x: number;
  y: number;
  on: number;
  lit: number;
  dim: number;
}

// What the page can point at on the book club held still, measured from its
// middle: its three sheets, the line round it, and its account.
interface Hits {
  x: number;
  y: number;
  sheets: [Path2D, Path2D, Path2D];
  round: Path2D;
  dot: { x: number; y: number; r: number };
}

interface Band {
  y0: number;
  y1: number;
  ground: Ground;
}

interface Group {
  short: string;
  shape: Shape;
  // How many px one unit of its shape is, and what that is before a wide
  // screen scales it up.
  unit: number;
  base: number;
  // Half its width and half its height, at a scale of 1.
  hw: number;
  hh: number;
  hue: number;
  seed: number;
  // How long after the box bursts it leaves, in seconds, how long it has
  // been out, and where it left from.
  delay: number;
  out: boolean;
  age: number;
  fx: number;
  fy: number;
  x: number;
  y: number;
  s: number;
  a: number;
  // Where it was a frame ago, and how fast it's going, smoothed.
  lx: number;
  ly: number;
  ux: number;
  uy: number;
  // How far its front sheet leans across, and how far the two in front
  // have sunk behind the back one.
  lean: number;
  sink: number;
  // Its place in the sky.
  sx: number;
  sy: number;
}

const TAU = Math.PI * 2;

// Liftoff's ink, paper and signal, and three more for the groups once
// they're out under the sky. The book club, the group the story follows, is
// the signal mustard of every full stop on the page. The others are paler, so
// it stands out among them.
const PAPER = 1;
const SIGNAL = 2;
const COLORS = ["#121211", "#f1eee6", "#eeb111", "#c9b8ff", "#93e6bb", "#ffa3c9"];
const HUES = [SIGNAL, 3, PAPER, 4, 5, 3, PAPER];
// The sky and the field. A white cloud's back sheets fade off into them.
// What's ink, what's paper and how deep the sky and the field are depend on
// the hour: by night the paper is the night sky and the ink is paper, as in
// liftoff.module.css. COLORS[PAPER] stays the paper white of anything on a color.
// `mark` is the signal for a small mark straight on the paper: by day the
// mustard is too light to see there, so it's deeper (--signal-deep). These
// are what's drawn where the page doesn't say; where it does, its own tokens
// win (setNight), so the canvas and the CSS can't drift apart.
const DAY = {
  ink: "#121211",
  paper: "#f1eee6",
  sky: "#2a5cf0",
  field: "#14864a",
  mark: "#9c6f00",
};
const NIGHT = {
  ink: "#eeebe3",
  paper: "#0c1020",
  sky: "#162d7c",
  field: "#0b4c2b",
  mark: "#eeb111",
};
let hour = DAY;

/** Day or night. The next frame is drawn in its colors: the page's own, read
 *  from its tokens on `page`, an element in it, where given. */
export function setNight(night: boolean, page?: Element) {
  const base = night ? NIGHT : DAY;
  hour = page ? { ...base, ...tokensOn(page) } : base;
}

// The page's colors for what's drawn here, as #rrggbb, read off a hidden
// probe in it, which resolves light-dark() for the hour. A token the page
// doesn't set is left out.
const TOKENS = {
  ink: "--ink",
  paper: "--paper",
  sky: "--sky",
  field: "--field",
  mark: "--signal-deep",
} as const;
function tokensOn(page: Element) {
  const probe = document.createElement("span");
  probe.style.display = "none";
  page.appendChild(probe);
  const out: Partial<Record<keyof typeof TOKENS, string>> = {};
  for (const [key, token] of Object.entries(TOKENS) as [keyof typeof TOKENS, string][]) {
    probe.style.color = `var(${token}, rgb(1, 2, 3))`;
    const color = getComputedStyle(probe).color;
    const parts = color.match(/[\d.]+/g);
    if (!parts || parts.length < 3 || color.replace(/\s/g, "") === "rgb(1,2,3)") continue;
    out[key] = `#${parts
      .slice(0, 3)
      .map((v) => Math.round(Number(v)).toString(16).padStart(2, "0"))
      .join("")}`;
  }
  probe.remove();
  return out;
}

// Which of the groups (groups.ts) come along, the book club first.
const WIDE = [0, 1, 3, 2, 4, 5, 6];
const NARROW = [0, 1, 3, 2, 6];
// Moving day's other groups, one on each host further off, in the order the
// page lists those hosts (FAR in Parts.tsx). How far toward the paper one is
// drawn is HAZE times how far off it is (1 - d), so the furthest are the
// palest; the page draws their plots as pale (.farPlot).
const FAR = [1, 3, 5, 2, 6, 4];
const HAZE = 0.75;
// Groups further off, behind the ones a picture is about, smaller and paler
// the further off they are, so those stand out among them: in the opening's
// sky, behind the groups that rose out of the box (`sky`); round the book
// club held still (`hold`); and over the band it rides along (`ride`). Each
// is one of the groups in groups.ts (`pick`), or in the sky, where all of those are
// already out and named, a shape of its own (`dots`, `seed`). `u` and `v` are
// where in the room it would be if nothing were in the way, across and down,
// 0 to 1, and `d` how near it is, where 1 is as near as the groups in front.
// Each finds the nearest place to its own that keeps clear of what's in front
// (the groups and their names in the sky, the book club and its notes, the
// lines under the book club riding), of what the page says to keep clear of,
// and of the ones placed before it. One with no room near its place, even a
// little smaller, isn't drawn. On a phone only the first four come.
interface Far {
  pick?: number;
  dots?: number;
  seed?: number;
  u: number;
  v: number;
  d: number;
}
type AroundKind = "sky" | "hold" | "ride";
const AROUND: Record<AroundKind, readonly Far[]> = {
  sky: [
    { dots: 22, seed: 7, u: 0.28, v: 0.5, d: 0.5 },
    { dots: 26, seed: 11, u: 0.74, v: 0.45, d: 0.45 },
    { dots: 16, seed: 3, u: 0.08, v: 0.8, d: 0.42 },
    { dots: 20, seed: 19, u: 0.92, v: 0.78, d: 0.5 },
    { dots: 18, seed: 29, u: 0.52, v: 0.22, d: 0.36 },
  ],
  hold: [
    { pick: 3, u: 0.12, v: 0.3, d: 0.75 },
    { pick: 1, u: 0.8, v: 0.16, d: 0.5 },
    { pick: 5, u: 0.93, v: 0.62, d: 0.62 },
    { pick: 4, u: 0.5, v: 0.93, d: 0.45 },
    { pick: 6, u: 0.6, v: 0.06, d: 0.38 },
    { pick: 2, u: 0.3, v: 0.62, d: 0.55 },
  ],
  ride: [
    { pick: 4, u: 0.16, v: 0.3, d: 0.5 },
    { pick: 2, u: 0.84, v: 0.18, d: 0.42 },
    { pick: 6, u: 0.56, v: 0.06, d: 0.34 },
    { pick: 3, u: 0.38, v: 0.62, d: 0.6 },
    { pick: 1, u: 0.7, v: 0.6, d: 0.48 },
  ],
};
// How far toward what's behind them one as near as the groups in front would
// be faded, and how much less that is for each step nearer. Even the nearest
// is paler than a group's back sheet (FADE). With one of the four things the
// book club's account holds picked out, they fade further, by this much.
const AROUND_HAZE = [0.97, 0.52] as const;
const AROUND_BACK = 0.45;
// How far they shift away from a mouse over the picture, in px, as the book
// club's front sheet leans toward it: the further off, the more.
const PARALLAX = 26;
// In the opening, on a tall sky, as on a tablet held upright or a phone, two
// rows of clouds leave a wide band of empty sky between them, so the clouds
// are spread over its height instead, each at its own height down it (0 to
// 1) by its place across, the book club still low in the middle. How tall
// the sky is beside its width decides how far toward these they go; a
// laptop's wide sky keeps the two rows.
const SPREAD: Record<number, readonly number[]> = {
  7: [0.42, 0.06, 0.66, 0.92, 0.28, 0.74, 0.1],
  5: [0.5, 0.08, 0.92, 0.3, 0.7],
};

// In seconds: how long each cloud leaves after the one before, how long one
// takes to float up to its place, and how long after the first has left
// their names come on.
const STAGGER = 0.092;
const LIFT = 1.4;
const NAMED = 1.7;

// The two sheets in front of the back one: how big each is beside it, and
// how far across it stands, as a share of the cloud's width, if the cloud
// has room for it there (sheetsFor fits them to each cloud). And how far the
// back sheet and the middle one are faded.
const SHEETS = [
  { k: 0.78, dx: -0.09 },
  { k: 0.52, dx: 0.15 },
] as const;
const FADE = [0.58, 0.3] as const;
// How much of a cloud's lean each of the two takes: the front one all of it.
const LEAN = [0.45, 1] as const;
// How much a sheet swells as its note lands, or as the cloud lands on its new
// host, and a cloud at rest.
const SWELL = 0.07;
const REST = [0, 0, 0];
// Held still, the book club hovers: how far up and down it goes, as a share
// of its height, and how fast, in radians a second.
const HOVER = 0.045;
const HOVER_RATE = 0.8;
// How big it can be drawn held still where its room runs the width of the
// part, as on a tablet held upright, beside 2.1 where it shares the width
// with the note.
const HELD_WIDE = 3.2;
// Picking out one of the four things the account holds: how far the others
// fade toward the paper, how much darker the one picked out gets, and how
// much its sheet swells.
const BACK_OFF = 0.72;
const DEEPEN = 0.6;
const LIFT_OUT = 0.55;
// Nothing picked out.
const NONE = [0, 0, 0, 0];
// Riding the band: how far the book club bobs up and down, in px, and how
// long under it the lines down to the band are, on a phone and wider: as
// long as the room over the band allows, between the shortest and longest.
const BOB = 4;
const TETHER = [
  [18, 84],
  [30, 112],
] as const;
// The dots on those lines: how big they are, how far apart, on a phone and
// wider, and how fast they run, in px a second.
const BEAD = 2.6;
const SPACING = [30, 38] as const;
const RUN = 30;
// Once it has ridden the band, the book club drifts along it toward a mouse:
// how quickly it's drawn there (the higher, the quicker it gets going and
// the sooner it arrives), and how fast it can go, in px a second.
const DRAW = 1.5;
const DRIFT = 320;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const approach = (v: number, target: number, rate: number, dt: number) =>
  v + (target - v) * (1 - Math.exp(-rate * dt));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const outQuint = (t: number) => 1 - (1 - clamp(t)) ** 5;
// Past its mark and back.
const outBack = (t: number, more: number) => 1 + (more + 1) * (t - 1) ** 3 + more * (t - 1) ** 2;
// A rise and a fall, once, as something goes from 0 to 1.
const bump = (u: number) => (u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0);

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One color part of the way to another.
const mixes = new Map<string, string>();
function mix(from: string, to: string, t: number) {
  const key = `${from}${to}${t}`;
  let made = mixes.get(key);
  if (!made) {
    const part = (hex: string, i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
    const parts = [1, 3, 5].map((i) => Math.round(lerp(part(from, i), part(to, i), t)));
    made = `rgb(${parts.join(" ")})`;
    mixes.set(key, made);
  }
  return made;
}

// A share rounded to a fiftieth, so a fade that moves doesn't fill mix's
// cache with colors a hair apart.
const step50 = (t: number) => Math.round(clamp(t) * 50) / 50;

// ------------------------------------------------------------------- shapes

// Where two lobes cross: the higher of the two places.
export function upper(a: Circle, b: Circle) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1e-6;
  const along = (a.r * a.r - b.r * b.r + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, a.r * a.r - along * along));
  return {
    x: a.x + (along * dx) / d + (off * dy) / d,
    y: a.y + (along * dy) / d - (off * dx) / d,
  };
}

// A cloud's outline over a chain of lobes, left to right: the arc of each
// between where it crosses its neighbors, from the foot of the first to the
// foot of the last. Angles are clockwise, as on a canvas.
export function arcsOf(circles: Circle[]): Arc[] {
  const arcs: Arc[] = [];
  let start = Math.PI / 2;
  circles.forEach((c, i) => {
    let end = Math.PI / 2;
    let next = 0;
    if (i < circles.length - 1) {
      const p = upper(c, circles[i + 1]);
      end = Math.atan2(p.y - c.y, p.x - c.x);
      next = Math.atan2(p.y - circles[i + 1].y, p.x - circles[i + 1].x);
    }
    arcs.push({ x: c.x, y: c.y, r: c.r, a0: start, a1: end });
    start = next;
  });
  return arcs;
}

// Whether a chain of lobes makes a cloud: each crosses the next above the
// base, and none is buried by its neighbors. `pad` tries it grown by that
// much, as the line round it is drawn.
function fits(lobes: Lobe[], pad: number) {
  const c = lobes.map((l) => ({ x: l.x, y: -l.r * l.lift, r: l.r + pad }));
  let start: number | null = null;
  for (let i = 0; i < c.length - 1; i++) {
    const a = c[i];
    const b = c[i + 1];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= Math.abs(a.r - b.r) + 0.05) return false;
    if (!pad && d >= (a.r + b.r) * 0.9) return false;
    const p = upper(a, b);
    if (p.y > -0.1 + pad) return false;
    const end = Math.atan2(p.y - a.y, p.x - a.x);
    if (start !== null) {
      const from = start > Math.PI / 2 ? start - TAU : start;
      if (!(from < end - 0.3)) return false;
    }
    start = Math.atan2(p.y - b.y, p.x - b.x);
  }
  return true;
}

// A cloud for a group: a chain of lobes, left to right, over a flat base.
// The two at the ends stand on the base and the ones between ride higher,
// highest at a peak that is somewhere different for each group. A bigger
// group gets more lobes.
export function lobesFor(dots: number, seed: number): Lobe[] {
  const k = dots < 22 ? 3 : dots < 40 ? 4 : 5;
  const span = k === 3 ? 0.8 : k === 4 ? 0.95 : 1.1;
  for (let attempt = 0; attempt < 60; attempt++) {
    const r = rng(seed + attempt * 131);
    const peak = 0.3 + r() * 0.4;
    const first = 0.27 + r() * 0.04;
    const last = 0.25 + r() * 0.05;
    const lobes: Lobe[] = [];
    for (let i = 0; i < k; i++) {
      const u = i / (k - 1);
      const between = i > 0 && i < k - 1;
      let rad = i === 0 ? first : last;
      let lift = 1;
      if (between) {
        const high = Math.exp(-(((u - peak) / 0.32) ** 2));
        rad = 0.3 + 0.1 * high + (r() - 0.5) * 0.04;
        lift = 1.12 + 0.56 * high + r() * 0.1;
      }
      const x = lerp(-span + first, span - last, u) + (between ? (r() - 0.5) * 0.06 : 0);
      lobes.push({ x, r: rad, lift });
    }
    if (fits(lobes, 0) && fits(lobes, 0.32)) return lobes;
  }
  return [
    { x: -0.5, r: 0.3, lift: 1 },
    { x: 0, r: 0.42, lift: 1.5 },
    { x: 0.5, r: 0.3, lift: 1 },
  ];
}

// The two sheets in front, fitted to one cloud. Each is as big as SHEETS
// has it, and stands as far across as SHEETS asks if the back sheet has room
// for it there. Where it doesn't, the front one would stick out past the
// back one's edge, at a foot or in the notch under a high bump. So a sheet
// that would stick out stands less far across, just far enough in to keep a
// rim of the back sheet round it. The rim thins to nothing at the base,
// where all three sheets stand. A sheet that swells on its own, picked out
// or as its note comes on, grows past where it was fitted, so it's fitted
// again at that size, and moves in as it swells.
const RIM = 0.02;
const RIM_RISE = 0.25;

export function sheetsFor(lobes: Lobe[]): Sheet[] {
  let x0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  for (const l of lobes) {
    x0 = Math.min(x0, l.x - l.r);
    x1 = Math.max(x1, l.x + l.r);
  }
  const mid = (x0 + x1) / 2;
  const width = x1 - x0;
  const back = edge(arcsOf(lobes.map((l) => ({ x: l.x, y: -l.r * l.lift, r: l.r }))), 32);
  // Whether a sheet standing `dx` across keeps the rim of the back sheet round
  // it all the way along its edge: every point of its edge inside the back
  // sheet's and at least the rim in from it. It stops at the first point that
  // isn't. Until 2026-11-30 it worked out how far in the nearest point was
  // and asked whether that was the rim or more, which came to the same
  // answers seven times more slowly, and the opening waited for it.
  const keeps = (k: number, dx: number) => {
    const circles = lobes.map((l) => ({
      x: mid + (l.x - mid) * k + dx * width,
      y: -l.r * l.lift * k,
      r: l.r * k,
    }));
    for (const p of edge(arcsOf(circles), 16)) {
      const rim = RIM * clamp(-p.y / RIM_RISE);
      if (inside(back, p)) {
        if (rim > 0 && near(back, p, rim)) return false;
      } else if (rim > 0 || apart(back, p) > 0) return false;
    }
    return true;
  };
  const fit = (k: number, dx: number) => {
    if (keeps(k, dx)) return dx;
    // Halve the way between where it sticks out and where it fits.
    let out = 0;
    let fits = 1;
    for (let i = 0; i < 10; i++) {
      const t = (out + fits) / 2;
      if (keeps(k, dx * (1 - t))) fits = t;
      else out = t;
    }
    return dx * (1 - fits);
  };
  return SHEETS.map(({ k, dx }) => {
    const at = fit(k, dx);
    return { k, dx: at, swelled: fit(k * (1 + SWELL), at) };
  });
}

// Points along an outline's arcs, `steps` to each.
function edge(arcs: Arc[], steps: number) {
  const points: { x: number; y: number }[] = [];
  for (const q of arcs) {
    const sweep = (q.a1 <= q.a0 ? q.a1 + TAU : q.a1) - q.a0;
    for (let i = 0; i <= steps; i++) {
      const a = q.a0 + (sweep * i) / steps;
      points.push({ x: q.x + q.r * Math.cos(a), y: q.y + q.r * Math.sin(a) });
    }
  }
  return points;
}

// Whether a point is inside an outline closed along its base, a hair above
// the base so a point on it counts by which side of the feet it's on.
function inside(points: { x: number; y: number }[], p: { x: number; y: number }) {
  const y = p.y - 1e-9;
  let odd = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i];
    const b = points[j];
    if (a.y > y !== b.y > y && p.x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) odd = !odd;
  }
  return odd;
}

// How far a point is from an outline's arcs, leaving out the base.
function apart(points: { x: number; y: number }[], p: { x: number; y: number }) {
  let least = Number.POSITIVE_INFINITY;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1));
    least = Math.min(least, Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy));
  }
  return least;
}

// Whether a point is nearer than `r` to an outline's arcs, leaving out the
// base. A piece of the outline further off than that across or down, however
// it runs, isn't measured.
function near(points: { x: number; y: number }[], p: { x: number; y: number }, r: number) {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.abs(p.x - a.x) - Math.abs(dx) > r + 1e-9) continue;
    if (Math.abs(p.y - a.y) - Math.abs(dy) > r + 1e-9) continue;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1));
    if (Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) < r) return true;
  }
  return false;
}

// Whether a point is in a cloud: in one of its lobes, or under them and over
// the base.
function within(lobes: Lobe[], x: number, y: number) {
  if (y > 0) return false;
  let roof = Number.POSITIVE_INFINITY;
  for (const l of lobes) {
    const dx = x - l.x;
    if (Math.abs(dx) >= l.r) continue;
    const cy = -l.r * l.lift;
    const half = Math.sqrt(l.r * l.r - dx * dx);
    if (y >= cy - half && y <= cy + half) return true;
    roof = Math.min(roof, cy - half);
  }
  return x >= lobes[0].x && x <= lobes[lobes.length - 1].x && y >= roof;
}

// Each of the groups in groups.ts has one shape, whatever the screen, and so does
// each of the groups further off that has a shape of its own.
function shapeOf(pick: number): Shape {
  return shapeFor(GROUPS[pick].dots, 40 + WIDE.indexOf(pick) * 17);
}

const shapes = new Map<string, Shape>();
function shapeFor(dots: number, seed: number): Shape {
  const key = `${dots}:${seed}`;
  const had = shapes.get(key);
  if (had) return had;
  const lobes = lobesFor(dots, seed);
  let x0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let top = 0;
  for (const l of lobes) {
    x0 = Math.min(x0, l.x - l.r);
    x1 = Math.max(x1, l.x + l.r);
    top = Math.min(top, -l.r * l.lift - l.r);
  }
  // How much it covers, counted on a fine grid.
  const step = 0.02;
  let count = 0;
  for (let y = top; y <= 0; y += step) {
    for (let x = x0; x <= x1; x += step) if (within(lobes, x, y)) count++;
  }
  const shape: Shape = {
    lobes,
    cx: (x0 + x1) / 2,
    cy: top / 2,
    hw: (x1 - x0) / 2,
    hh: -top / 2,
    area: count * step * step,
    sheets: sheetsFor(lobes),
  };
  shapes.set(key, shape);
  return shape;
}

// A cloud's outline at a scale, measured from the middle of the cloud: the
// arc of each lobe between where it crosses its neighbors, pushed out by
// `pad`. The lobes breathe a little with the time, unless `breath` is 0.
function outline(g: Group, s: number, pad: number, t: number, breath = 1): Outline {
  const unit = g.unit * s;
  const { lobes, cx, cy } = g.shape;
  const circles = lobes.map((l, i) => {
    const r = l.r * (1 + 0.03 * breath * Math.sin(t * 0.55 + i * 1.9 + g.seed));
    return { x: (l.x - cx) * unit, y: (-r * l.lift - cy) * unit, r: r * unit + pad };
  });
  return { arcs: arcsOf(circles), base: -cy * unit + pad };
}

// Adds an outline to the path: as it is, or shrunk by `k` toward its base,
// moved `dx` across and `sink` down, which is how the smaller sheets stand
// in front.
function trace(c: CanvasPath, o: Outline, k = 1, dx = 0, sink = 0) {
  const dy = o.base * (1 - k) + sink;
  c.moveTo(o.arcs[0].x * k + dx, o.base + sink);
  for (const q of o.arcs) c.arc(q.x * k + dx, q.y * k + dy, q.r * k, q.a0, q.a1);
  c.closePath();
}

// Adds the first `share` of an outline to the path, from the foot of its
// first lobe over the top and back along the base.
function partway(c: CanvasRenderingContext2D, o: Outline, share: number) {
  const first = o.arcs[0];
  const last = o.arcs[o.arcs.length - 1];
  const sweep = (q: Arc) => (q.a1 <= q.a0 ? q.a1 + TAU : q.a1) - q.a0;
  let whole = last.x - first.x;
  for (const q of o.arcs) whole += sweep(q) * q.r;
  let left = whole * share;
  for (const q of o.arcs) {
    const length = sweep(q) * q.r;
    c.arc(q.x, q.y, q.r, q.a0, q.a0 + sweep(q) * Math.min(1, left / length));
    left -= length;
    if (left <= 0) return;
  }
  c.lineTo(last.x - left, o.base);
}

export class Clouds {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private opts: Options;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private small = false;
  // On screens wider than a laptop's the clouds are drawn bigger, up to 1.4.
  private big = 1;
  private built = "";
  private groups: Group[] = [];
  // Moving day's groups on the hosts further off. Only a part has them.
  private far: Group[] = [];
  // The groups further off (AROUND), for the picture this canvas shows, where
  // each is placed and how big, whether it found the room, and how far it
  // has come on.
  private aroundKind: AroundKind | null = null;
  private aroundTier = "";
  private around: Group[] = [];
  private aroundAt: { x: number; y: number; s: number; d: number; on: boolean }[] = [];
  private aroundOn: number[] = [];
  private P: Places | null = null;
  // How big the clouds are drawn in the sky, to make use of its room, and
  // whether there's the room for all their names or only the book club's.
  private skyScale = 1;
  private named = true;
  private t = 0;
  // Seconds since the clouds started to leave the box.
  private since = 0;
  // How much of each scene's own drawing shows: the names in the sky, the
  // notes on the account, the lines down to the band, the shadow on the ground.
  private v = { sky: 0, hold: 0, ride: 0, move: 0 };
  // How far each sheet of the book club's cloud is swollen: the back one for
  // its members, the middle one for its roles, the front one for its account.
  private swell = [0, 0, 0];
  // Where a mouse is over the picture, across it from the middle, -0.5 to
  // 0.5, and how far the sheets have leaned toward it.
  private pointer = 0;
  private toward = 0;
  // Whether the next step puts every cloud straight in its place (settle).
  private jump = false;
  // The four things the book club's account holds, in the order of the notes:
  // which one the page has picked out, and how far each one is picked out.
  private picked: number | null = null;
  private lit = [0, 0, 0, 0];
  // Where the book club rests, held still, before it hovers: the notes stay
  // put by it while the cloud hovers.
  private rest = Number.NaN;
  // Riding the band: where along it a mouse has drawn the book club to, as a
  // share of the picture's width (NaN until a mouse has been over it), and
  // where along the band the cloud has got to, 0 to 1, and how fast it's
  // going, in px a second.
  private drawn = Number.NaN;
  private along = Number.NaN;
  private speed = 0;
  // Where the notes go, how big their names are, and what can be pointed at,
  // as last drawn.
  private noteAt: Note[] = [];
  private noteSize = 14.5;
  private hits: Hits | null = null;

  constructor(canvas: HTMLCanvasElement, opts: Options) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    this.ctx = ctx;
    this.canvas = canvas;
    this.opts = opts;
  }

  resize(w: number, h: number) {
    if (w < 1 || h < 1) return;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.small = w < 760;
    const tier = this.small ? "s" : "l";
    if (tier !== this.built) this.build(tier);
    this.big = this.small ? 1 : clamp(w / 1440, 1, 1.4);
    for (const g of [...this.groups, ...this.far, ...this.around]) {
      g.unit = g.base * this.big;
      g.hw = g.shape.hw * g.unit;
      g.hh = g.shape.hh * g.unit;
    }
  }

  place(places: Places) {
    this.P = places;
    this.layout();
    this.arrangeAround();
  }

  // Where a mouse is over the picture, measured from its middle: -0.5 at the
  // left edge, 0.5 at the right. The sheets lean toward it.
  point(x: number) {
    this.pointer = clamp(x, -0.5, 0.5);
  }

  // Where a mouse is across the picture, in px from its left edge. Once the
  // book club has ridden the band, it drifts along the band until it's under
  // there, and stays where it last was drawn to when the mouse goes.
  follow(x: number) {
    if (this.W) this.drawn = clamp(x / this.W);
  }

  // The next step puts every cloud straight where it should be, with no
  // trip there: for a part that's already played, or one that has come to
  // rest and then been resized.
  settle() {
    this.jump = true;
  }

  // Picks out one of the four things the book club's account holds, by its
  // place in the notes, or none.
  focus(k: number | null) {
    this.picked = k;
  }

  // Which of the four is under a point of the canvas, if any: the account's
  // dot or its sheet, the roles' sheet, the members' sheet, or the line round
  // them for the rules. Only once its note is on.
  hit(x: number, y: number): number | null {
    const h = this.hits;
    if (!h) return null;
    const on = (k: number) => (this.noteAt[k]?.on ?? 0) > 0.5;
    const px = x - h.x;
    const py = y - h.y;
    if (on(0) && Math.hypot(px - h.dot.x, py - h.dot.y) <= h.dot.r) return 0;
    const c = this.ctx;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    const inside = (p: Path2D) => c.isPointInPath(p, px, py);
    let found: number | null = null;
    if (on(0) && inside(h.sheets[2])) found = 0;
    else if (on(2) && inside(h.sheets[1])) found = 2;
    else if (on(1) && inside(h.sheets[0])) found = 1;
    else if (on(3) && inside(h.round)) found = 3;
    c.restore();
    return found;
  }

  // Where the notes go, as last drawn, and how big their names are set.
  notes(): { at: readonly Note[]; size: number } {
    return { at: this.noteAt, size: this.noteSize };
  }

  // ------------------------------------------------------------------ build

  private build(tier: string) {
    this.built = tier;
    const r = rng(23);
    const picks = this.opts.single ? [0] : this.small ? NARROW : WIDE;
    const make = (pick: number, i: number) =>
      this.makeGroup(GROUPS[pick].short, shapeOf(pick), GROUPS[pick].dots, i, r);
    this.groups = picks.map(make);
    this.far = this.opts.single ? FAR.map((pick, k) => make(pick, k + 1)) : [];
    this.aroundKind = null;
  }

  private makeGroup(short: string, shape: Shape, dots: number, i: number, r: () => number): Group {
    const scale = this.small ? 0.62 : 1;
    const sp = this.small ? 7.2 : 9;
    // A cloud covers a little more than a disc of the group's dots
    // (groups.ts), so a bigger group is a bigger cloud.
    const n = Math.max(9, Math.round(dots * scale));
    const disc = sp * Math.sqrt(n / Math.PI) * 1.16;
    const base = Math.sqrt((Math.PI * disc * disc * 1.115) / shape.area);
    return {
      short,
      shape,
      unit: base * this.big,
      base,
      hw: shape.hw * base * this.big,
      hh: shape.hh * base * this.big,
      hue: HUES[i % HUES.length],
      seed: r() * TAU,
      // The book club first, then the rest in turn.
      delay: i * STAGGER,
      out: false,
      age: LIFT,
      fx: 0,
      fy: 0,
      x: 0,
      y: 0,
      s: 0.1,
      a: 0,
      lx: 0,
      ly: 0,
      ux: 0,
      uy: 0,
      lean: 0,
      sink: 0,
      sx: 0,
      sy: 0,
    };
  }

  // The groups further off for one picture, made again if the picture or the
  // size of screen they're made for has changed.
  private aroundFor(kind: AroundKind) {
    if (this.aroundKind === kind && this.aroundTier === this.built) return;
    this.aroundKind = kind;
    this.aroundTier = this.built;
    const r = rng(41);
    const list = AROUND[kind].slice(0, this.small ? 4 : undefined);
    this.around = list.map((f, k) => {
      if (f.pick !== undefined) {
        const d = GROUPS[f.pick];
        return this.makeGroup(d.short, shapeOf(f.pick), d.dots, k + 1, r);
      }
      const dots = f.dots ?? 20;
      return this.makeGroup("", shapeFor(dots, f.seed ?? k), dots, k + 1, r);
    });
    this.aroundAt = [];
    this.aroundOn = this.around.map(() => 0);
  }

  // ----------------------------------------------------------------- layout

  // The clouds' places in the sky, as big as it has the room for.
  private layout() {
    const P = this.P;
    if (!P?.sky || !this.groups.length) return;
    const tall = P.sky.h > (this.small ? 190 : 210);
    this.named = tall || !this.small;
    // On a screen taller than it's wide, a tablet held upright, the sky is
    // tall, and the clouds are as big as it has the room for up to more, and
    // more again on a big tablet.
    const upright = 2.2 * clamp(this.W / 820, 1, 1.4);
    let scale = this.small ? 1.5 : this.H > this.W ? upright : 1.4;
    let found = this.arrange(P.sky, scale);
    while (!found.fits && scale > 0.5) {
      scale -= 0.05;
      found = this.arrange(P.sky, scale);
    }
    this.skyScale = scale;
    this.groups.forEach((g, i) => {
      g.sx = found.at[i].x;
      g.sy = found.at[i].y;
    });
  }

  // The clouds' places at one scale: across the sky in one row, every other
  // one set as much lower as there's the height for, the book club in the
  // middle and among the lower ones, as it is on a tall sky (SPREAD), so on
  // the way from one to the other no two clouds cross over.
  // Then they're pushed apart until none overlap, each with room for its
  // name. `fits` is whether the sky had the room.
  private arrange(sky: Rect, scale: number) {
    const n = this.groups.length;
    const label = this.small ? 15 : 20;
    // Room between them, enough that two drifting toward each other don't meet.
    const gap = this.small ? 14 : 30;
    // The box each needs: the cloud, and its name under it where it has one.
    // `drop` is how far the box's middle is under the cloud's.
    const boxes = this.groups.map((g, i) => {
      const under = this.named || i === 0 ? label : 0;
      return {
        hw: Math.max(g.hw * scale, g.short.length * (this.small ? 3 : 3.5)),
        hh: g.hh * scale + under / 2,
        drop: under / 2,
      };
    });
    // How far the clouds are spread over the sky's height (SPREAD).
    const spread = SPREAD[n];
    const tall = spread ? clamp((sky.h / sky.w - 0.35) / 0.35) : 0;
    const at = boxes.map((box, i) => {
      // The book club takes the middle slot, the rest go out from it in turn.
      const mid = Math.round((n - 1) / 2);
      const slot = Math.round(mid + (i % 2 ? 1 : -1) * Math.ceil(i / 2));
      const low = slot % 2 === mid % 2;
      const top = sky.y + box.hh;
      const bottom = sky.y + sky.h - box.hh;
      const row = low ? 0.88 : 0.1;
      return {
        x: sky.x + ((slot + 0.5) / n) * sky.w,
        y: lerp(top, bottom, lerp(row, spread?.[slot] ?? row, tall)),
      };
    });
    // How far two boxes are into each other, across and down.
    const into = (i: number, j: number) => ({
      x: boxes[i].hw + boxes[j].hw + gap - Math.abs(at[j].x - at[i].x),
      y: boxes[i].hh + boxes[j].hh + gap - Math.abs(at[j].y - at[i].y),
    });
    for (let it = 0; it < 200; it++) {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const over = into(i, j);
          if (over.x <= 0 || over.y <= 0) continue;
          // Apart, whichever way is shorter.
          if (over.x < over.y) {
            const push = (over.x / 2) * (at[j].x < at[i].x ? -1 : 1);
            at[i].x -= push;
            at[j].x += push;
          } else {
            const push = (over.y / 2) * (at[j].y < at[i].y ? -1 : 1);
            at[i].y -= push;
            at[j].y += push;
          }
        }
        const box = boxes[i];
        at[i].x = clamp(at[i].x, sky.x + box.hw, Math.max(sky.x + box.hw, sky.x + sky.w - box.hw));
        at[i].y = clamp(at[i].y, sky.y + box.hh, Math.max(sky.y + box.hh, sky.y + sky.h - box.hh));
      }
    }
    let fits = true;
    for (let i = 0; i < n; i++) {
      if (boxes[i].hw * 2 > sky.w || boxes[i].hh * 2 > sky.h) fits = false;
      for (let j = i + 1; j < n; j++) {
        const over = into(i, j);
        if (over.x > 1 && over.y > 1) fits = false;
      }
    }
    return { fits, at: at.map((p, i) => ({ x: p.x, y: p.y - boxes[i].drop })) };
  }

  // Where the book club sits held still, and how big: the figure, the cloud
  // and its notes, in the middle of its room. Where that room runs the width
  // of the part, as on a tablet held upright (liftoff.module.css), it can be
  // bigger than beside the note; on a phone it's as big as the width allows.
  private holdAt(g: Group, hold: Rect) {
    const notes = this.small ? 108 : 160;
    const pad = this.small ? 14 : 24;
    const wide = (hold.w - notes - pad * 2) / (g.hw * 2);
    const high = (hold.h - pad * 2) / (g.hh * 2);
    const most = this.small ? 2 : hold.w > this.W * 0.7 ? HELD_WIDE : 2.1;
    const s = clamp(Math.min(wide, high), 0.5, most);
    return {
      x: hold.x + Math.max(g.hw * s + pad, (hold.w - notes) / 2),
      y: hold.y + hold.h / 2,
      s,
    };
  }

  // How big the book club is drawn riding the band, and how long the lines
  // under it are. The cloud is sized with the shortest lines, and the lines
  // take what room is left over it, up to the longest. On a tablet held
  // upright there's sky to spare over the band, so the cloud can take more of
  // the width and be bigger.
  private rideScale(g: Group, ride: Rect) {
    const [least, most] = TETHER[this.small ? 0 : 1];
    const upright = !this.small && this.H > this.W;
    const high = (ride.h - least - 12) / (g.hh * 2);
    const wide = (ride.w * (upright ? 0.56 : 0.44)) / (g.hw * 2);
    const s = clamp(Math.min(wide, high), 0.5, upright ? 3 : 2.1);
    return { s, tether: clamp(ride.h - 12 - g.hh * 2 * s, least, most) };
  }

  // How big the names of the notes are set, beside the book club held still
  // at a scale: bigger on a wide screen, and beside a cloud drawn bigger than
  // usual, as on a tablet held upright.
  private noteSizeAt(s: number) {
    return this.small ? 12.5 : 14.5 * Math.min(Math.max(this.big, s / 2.1), 1.25);
  }

  // What the groups further off keep clear of in front, how big the groups
  // in front are drawn, and the room they're placed in, for the picture this
  // canvas shows, or null if it has none. Held still, the book club's figure
  // is the cloud, the line round it and its notes out to the end of their
  // names, as high and low as it hovers. Riding, it's the lines under the
  // cloud down to the band, all along it: the cloud itself rides across in
  // front of the groups further off. In the sky, it's each group and its
  // name.
  private infront(): { kind: AroundKind; room: Rect; taken: Rect[]; s: number } | null {
    const P = this.P;
    const main = this.groups[0];
    if (!P || !main) return null;
    const clear = (P.around?.clear ?? []).filter((r) => r.w > 0 && r.h > 0);
    if (P.hold && P.around) {
      const held = this.holdAt(main, P.hold);
      const pad = (this.small ? 9 : 13) * (1 + (held.s - 1) * 0.4);
      const left = held.x - main.hw * held.s - pad;
      const lx = held.x + main.hw * held.s + pad + (this.small ? 20 : 38);
      this.font(this.noteSizeAt(held.s), 520);
      const names = this.opts.notes ?? [];
      const label = Math.max(0, ...names.map((n) => this.ctx.measureText(n).width)) + 26;
      const high = main.hh * held.s * (1 + HOVER) + pad;
      const figure = { x: left, y: held.y - high, w: lx + label - left, h: high * 2 };
      return { kind: "hold", room: P.around.room, taken: [...clear, figure], s: held.s };
    }
    if (P.ride) {
      const { s, tether } = this.rideScale(main, P.ride);
      const foot = P.ride.y + P.ride.h - tether - BOB;
      const lines = { x: P.ride.x, y: foot, w: P.ride.w, h: P.ride.y + P.ride.h - foot };
      return { kind: "ride", room: P.ride, taken: [...clear, lines], s };
    }
    if (P.sky && !this.opts.single) {
      const label = this.small ? 15 : 20;
      const taken = this.groups.map((g, i) => {
        const hw = g.hw * this.skyScale + 4 * this.skyScale;
        const hh = g.hh * this.skyScale + 3;
        const under = this.named || i === 0 ? label : 0;
        const name = Math.min(g.short.length * (this.small ? 3 : 3.5), P.sky?.w ?? 0);
        const w = Math.max(hw, name);
        return { x: g.sx - w, y: g.sy - hh, w: w * 2, h: hh * 2 + under };
      });
      return { kind: "sky", room: P.sky, taken: [...clear, ...taken], s: this.skyScale };
    }
    return null;
  }

  // The places of the groups further off (AROUND).
  private arrangeAround() {
    const front = this.infront();
    const before = this.aroundAt;
    this.aroundAt = [];
    if (!front) {
      this.around = [];
      this.aroundKind = null;
      return;
    }
    this.aroundFor(front.kind);
    const { kind, room, taken } = front;
    const list = AROUND[kind];
    const gap = this.small ? 10 : 18;
    const free = (x: number, y: number, hw: number, hh: number) =>
      !taken.some(
        (r) =>
          x + hw + gap > r.x &&
          x - hw - gap < r.x + r.w &&
          y + hh + gap > r.y &&
          y - hh - gap < r.y + r.h,
      );
    // The nearest free place to (tx, ty) for a cloud that size, no further
    // than `reach`, looked for on a grid.
    const reach = Math.max(room.w, room.h) * 0.25;
    const grid = this.small ? 4 : 6;
    const nearest = (tx: number, ty: number, hw: number, hh: number) => {
      let best: { x: number; y: number } | null = null;
      let far = reach;
      for (let y = room.y + hh; y <= room.y + room.h - hh; y += grid) {
        if (Math.abs(y - ty) > far) continue;
        for (let x = room.x + hw; x <= room.x + room.w - hw; x += grid) {
          const d = Math.hypot(x - tx, y - ty);
          if (d < far && free(x, y, hw, hh)) {
            far = d;
            best = { x, y };
          }
        }
      }
      return best;
    };
    this.around.forEach((g, k) => {
      const a = list[k];
      const tx = room.x + a.u * room.w;
      const ty = room.y + a.v * room.h;
      for (const smaller of [1, 0.8]) {
        const s = front.s * a.d * smaller;
        const hw = g.hw * s;
        const hh = g.hh * s * (1 + HOVER);
        const at = nearest(tx, ty, hw, hh);
        if (!at) continue;
        this.aroundAt[k] = { x: at.x, y: at.y, s, d: a.d, on: true };
        taken.push({ x: at.x - hw, y: at.y - hh, w: hw * 2, h: hh * 2 });
        return;
      }
      // Left where it was, if it was anywhere, to fade out there.
      const was = before[k];
      this.aroundAt[k] = { x: was?.x ?? tx, y: was?.y ?? ty, s: front.s * a.d, d: a.d, on: false };
    });
  }

  // Where the account is on a cloud: in the middle of its front sheet,
  // wherever that has leaned to.
  private account(g: Group) {
    const front = g.shape.sheets[1];
    const swell = g === this.groups[0] ? this.swell : REST;
    return {
      x: g.x + lerp(front.dx, front.swelled, swell[2]) * g.hw * 2 * g.s + g.lean,
      y: g.y + g.hh * g.s * (1 - front.k) + g.sink,
    };
  }

  // How big the ring round the account is. On a small cloud it's no bigger
  // than the front sheet has room for.
  private ring(g: Group) {
    const k = this.small ? 0.85 : 1;
    return Math.min(9 * k * (1 + (g.s - 1) * 0.5), g.hh * g.s * SHEETS[1].k * 0.6);
  }

  // ----------------------------------------------------------------- update

  // Where along the band the book club has got to, 0 to 1.
  private rideAt(story: number) {
    return lerp(0.1, 0.9, smooth(0, 1, story));
  }

  // Where along the band the book club is, 0 to 1, given where the cloud's
  // middle can go along it, in px. It rides from one end toward the other as
  // its story runs. Once it has, and a mouse has been over the picture, it
  // drifts toward the mouse, like a weight on a spring that doesn't bounce:
  // it gets going, then slows as it gets there. Settled, it's there at once.
  private alongBand(story: number, left: number, right: number, snap: boolean, dt: number) {
    const ride = this.rideAt(story);
    const span = right - left;
    if (story < 1 || !Number.isFinite(this.drawn) || span < 1) {
      this.along = ride;
      this.speed = 0;
      return ride;
    }
    const to = clamp((this.drawn * this.W - left) / span);
    if (snap) {
      this.along = to;
      this.speed = 0;
      return to;
    }
    if (!Number.isFinite(this.along)) this.along = ride;
    const gap = (to - this.along) * span;
    const pull = DRAW * DRAW * gap - 2 * DRAW * this.speed;
    this.speed = clamp(this.speed + pull * dt, -DRIFT, DRIFT);
    this.along = clamp(this.along + (this.speed * dt) / span);
    return this.along;
  }

  // How far along its trip to the new host the book club is, 0 to 1, and how
  // far through the hop it gives as it lands.
  // How big the book club is drawn on moving day: as much of the narrower
  // plot as it has the width for, and no taller than the room over the plots
  // allows.
  private moveScale(g: Group, move: NonNullable<Places["move"]>) {
    const wide = (Math.min(move.from.w, move.to.w) * (this.small ? 0.76 : 0.6)) / (g.hw * 2);
    const high = (move.room.h * 0.4) / (g.hh * 2);
    return clamp(Math.min(wide, high), 0.5, this.small ? 1.8 : 2.1);
  }

  private tripAt(play: number) {
    return clamp((play - TRAVEL.start) / TRAVEL.length);
  }

  private hopAt(play: number) {
    return clamp((play - TRAVEL.start - TRAVEL.length) / TRAVEL.hop);
  }

  step(dt: number, b: Beat) {
    const P = this.P;
    if (!P || !this.W || !this.groups.length) return;
    // With reduced motion nothing moves. Settled, the clouds go straight to
    // their places this once.
    const still = this.opts.reduced;
    const snap = still || this.jump;
    this.jump = false;
    if (!snap && !b.held) this.t += dt * (b.pace ?? 1);
    const scene = b.scene;

    // The clouds leave the box once it has burst.
    const released = scene > 1 || (scene === 1 && b.released);
    if (!released) this.since = 0;
    else if (!b.held) this.since += dt;

    // Held, the fades from one part to the next stop where they are too.
    const ease = (cur: number, to: number, rate = 3.2) =>
      snap ? to : b.held ? cur : approach(cur, to, rate, dt);
    const v = this.v;
    v.sky = ease(v.sky, scene === 1 && (snap || this.since > NAMED) ? 1 : 0, 3);
    this.toward = ease(this.toward, this.pointer, 3.5);
    v.hold = ease(v.hold, scene === 2 ? 1 : 0, 4);
    v.ride = ease(v.ride, scene === 3 ? 1 : 0, 4);
    v.move = ease(v.move, scene === 4 ? 1 : 0, 4);

    // Held still, one of the four things the account holds can be picked
    // out, quickly. Without motion it's picked out at once.
    for (let k = 0; k < 4; k++) {
      const to = scene === 2 && this.picked === k ? 1 : 0;
      this.lit[k] = still ? to : approach(this.lit[k], to, 10, dt);
    }
    const lit = this.lit;

    // Each sheet of the book club's cloud swells a little as the note that
    // names it comes on, and all three as it lands on its new host. A sheet
    // picked out stands a little bigger too.
    const landed = v.move * bump(this.hopAt(b.play));
    this.swell[0] = Math.max(v.hold * bump(this.tick(1, b.play)), landed, lit[1] * LIFT_OUT);
    this.swell[1] = Math.max(v.hold * bump(this.tick(2, b.play)), landed, lit[2] * LIFT_OUT);
    this.swell[2] = Math.max(v.hold * bump(this.tick(0, b.play)), landed, lit[0] * LIFT_OUT);

    // Clouds. Shut in, they wait in the upper part of the box.
    const box = P.box ?? { x: this.W / 2, y: this.H / 2, w: 0, h: 0 };
    const boxX = box.x + box.w / 2;
    const boxY = box.y + box.h * 0.35;
    this.groups.forEach((g, i) => {
      let tx = g.sx;
      let ty = g.sy;
      let s = this.skyScale;
      let a = scene === 1 ? 1 : 0;
      if (i === 0 && scene >= 2) {
        a = scene < 5 ? 1 : 0;
        if (scene === 2 && P.hold) {
          const held = this.holdAt(g, P.hold);
          s = held.s;
          tx = held.x;
          ty = held.y;
          // It hovers a little, slowly up and down, round where it rests. If
          // where it rests moves, the notes glide there along with it.
          this.rest = snap || !Number.isFinite(this.rest) ? ty : approach(this.rest, ty, 2.8, dt);
          if (!still) ty += Math.sin(this.t * HOVER_RATE + 0.6) * g.hh * s * HOVER;
        } else if (scene === 3 && P.ride) {
          // Over the band, with room under it for the lines down to the apps.
          // The cloud is sized with the shortest lines, and the lines take
          // what room is left over it, up to the longest.
          const riding = this.rideScale(g, P.ride);
          s = riding.s;
          const tether = riding.tether;
          const left = P.ride.x + g.hw * s + 6;
          const right = P.ride.x + P.ride.w - g.hw * s - 6;
          const u = still ? 0.5 : this.alongBand(b.story, left, right, snap, dt);
          const bob = still ? 0 : Math.sin(this.t * 1.7) * BOB;
          tx = lerp(left, right, u);
          ty = P.ride.y + P.ride.h - tether - g.hh * s + bob;
        } else if (scene === 4 && P.move) {
          // Moving day: standing at the far end of the first host's plot,
          // the near end left to the notices stuck up there (Parts.tsx), then
          // up, across and down into the middle of the second's. It goes up
          // before it goes across and comes down after, and gives a little
          // hop as it lands.
          const { room, from, to } = P.move;
          s = this.moveScale(g, P.move);
          const u = still ? 1 : this.tripAt(b.play);
          const across = smooth(0.12, 0.88, u);
          const ground = lerp(from.y, to.y, across);
          // As high as the room over the plots allows, up to a few heights.
          const peak = clamp(ground - room.y - g.hh * s * 2 - 8, 0, g.hh * s * 4.5);
          const up = Math.sin(Math.PI * u) ** 0.6 * peak;
          const hop = still ? 0 : bump(this.hopAt(b.play)) * g.hh * s * 0.14;
          tx = lerp(from.x + from.w - g.hw * s, to.x + to.w / 2, across);
          ty = ground - g.hh * s - up - hop;
        }
      }
      const should = snap ? scene >= 1 : released && this.since >= g.delay;
      if (snap) {
        g.out = should;
        g.x = tx;
        g.y = ty;
        g.s = s;
        g.a = should ? a : 0;
        g.age = LIFT;
        g.lx = tx;
        g.ly = ty;
        g.ux = 0;
        g.uy = 0;
        g.lean = 0;
        g.sink = 0;
        return;
      }
      if (b.held) return;
      if (should && !g.out && scene >= 2) {
        // A part of its own: the book club comes down into its place from a
        // little above it, as it comes into view.
        g.out = true;
        g.age = LIFT;
        g.x = tx;
        g.y = ty - g.hh * s * 0.5;
        g.lx = g.x;
        g.ly = g.y;
        g.s = s * 0.9;
        g.a = 0;
      } else if (should && !g.out) {
        // Out of the burst box: small, from behind the top of the word.
        g.out = true;
        g.age = 0;
        g.fx = boxX + (g.sx - boxX) * 0.34;
        g.fy = box.y + box.h * 0.22;
        g.x = g.fx;
        g.y = g.fy;
        g.lx = g.x;
        g.ly = g.y;
        g.s = this.skyScale * 0.1;
      } else if (!should && g.out) {
        g.out = false;
      }
      if (!g.out) {
        // Shut in, or on its way back in: it shrinks into the box and is gone.
        g.a = approach(g.a, 0, 7, dt);
        g.x = approach(g.x, boxX, 4, dt);
        g.y = approach(g.y, boxY, 4, dt);
        g.s = approach(g.s, this.skyScale * 0.14, 4, dt);
        return;
      }
      if (scene === 1) {
        // Floating: it drifts a little round its place.
        tx += Math.sin(this.t * 0.13 + g.seed) * 4 * s;
        ty += Math.sin(this.t * 0.21 + g.seed * 2) * 3;
        g.age += dt;
        if (g.age < LIFT) {
          // On its way up: a quick lift and a long float, up faster than
          // across, and a little over its size before it settles.
          g.x = lerp(g.fx, tx, easeOut(clamp(g.age / 1.15)));
          g.y = lerp(g.fy, ty, outQuint(g.age / LIFT));
          g.s = s * lerp(0.1, 1, outBack(clamp(g.age / 0.76), 1.5));
          g.a = clamp(g.age / 0.11);
        } else {
          g.x = approach(g.x, tx, 3, dt);
          g.y = approach(g.y, ty, 3, dt);
          g.s = approach(g.s, s, 2.6, dt);
          g.a = approach(g.a, a, 6, dt);
        }
      } else {
        // On its trip to the new host it keeps close to its path.
        const trip = scene === 4 && b.play > TRAVEL.start;
        const rate = scene === 3 ? 5 : trip ? 9 : 2.8;
        g.age = LIFT;
        g.x = approach(g.x, tx, rate, dt);
        g.y = approach(g.y, ty, rate, dt);
        g.s = approach(g.s, s, 2.8, dt);
        g.a = approach(g.a, a, 5, dt);
      }

      // Its sheets: the two in front sway a little on their own, trail
      // behind as it moves, and lean toward a mouse over the picture. On
      // the way up they sink back behind the one at the back.
      const width = g.hw * 2 * g.s;
      const step = Math.max(dt, 0.001);
      g.ux = approach(g.ux, (g.x - g.lx) / step, 9, dt);
      g.uy = approach(g.uy, (g.y - g.ly) / step, 9, dt);
      g.lx = g.x;
      g.ly = g.y;
      const sway = Math.sin(this.t * 0.37 + g.seed * 1.3) * 0.014 * width;
      const lean = sway - g.ux * 0.05 + this.toward * 0.07 * width;
      g.lean = clamp(lean, -0.075 * width, 0.075 * width);
      g.sink = clamp(-g.uy * 0.03, 0, g.hh * g.s * 0.18);
    });

    // Moving day's other groups stand in the middle of their hosts' plots,
    // further off, as big as they'd be that far away beside the book club.
    // They come up out of the paper one after another as the part begins,
    // and stay where they are, only swaying a little.
    const far = scene === 4 && P.move ? P.move : null;
    this.far.forEach((g, k) => {
      const at = far?.far?.[k];
      if (!far || !at || at.w < 1) {
        g.a = 0;
        return;
      }
      g.s = this.moveScale(this.groups[0], far) * at.d;
      g.x = at.x + at.w / 2;
      g.y = at.y - g.hh * g.s;
      g.a = easeOut(clamp((b.play - 0.02 - k * 0.03) / 0.12));
      const width = g.hw * 2 * g.s;
      g.lean = Math.sin(this.t * 0.37 + g.seed * 1.3) * 0.014 * width;
      g.sink = 0;
    });

    // The groups further off come up out of what's behind them one after
    // another, in a part as it begins, a little after the book club, and in
    // the opening once the groups are out of the box and named. Then they
    // float where they are: drifting a little, hovering more slowly the
    // further off they are, and shifting away from a mouse. Placed again, as
    // when a card opens on a phone, they glide to their new places, and one
    // with no room there fades out.
    const kind = this.aroundKind;
    const showing =
      kind === "hold" ? scene === 2 : kind === "ride" ? scene === 3 : kind === "sky" && scene === 1;
    const seen = kind === "hold" ? v.hold : kind === "ride" ? v.ride : v.sky;
    this.around.forEach((g, k) => {
      const at = this.aroundAt[k];
      const on = showing && !!at?.on;
      this.aroundOn[k] = snap ? Number(on) : approach(this.aroundOn[k], on ? 1 : 0, 4, dt);
      const entry =
        kind === "sky"
          ? snap
            ? 1
            : easeOut(clamp((this.since - NAMED - k * 0.15) / 0.9))
          : easeOut(clamp((b.play - 0.06 - k * 0.05) / 0.22));
      g.a = this.aroundOn[k] * entry * seen;
      if (!at) return;
      const off = 1 - at.d;
      let x = at.x - this.toward * PARALLAX * off * this.big;
      let y = at.y + (1 - g.a) * g.hh * at.s * 0.25;
      if (!still) {
        x += Math.sin(this.t * 0.13 + g.seed) * 4 * at.s;
        y += Math.sin(this.t * HOVER_RATE * (0.5 + 0.5 * at.d) + g.seed) * g.hh * at.s * HOVER;
      }
      if (snap || !g.out) {
        g.out = true;
        g.x = x;
        g.y = y;
        g.s = at.s;
      } else {
        g.x = approach(g.x, x, 2.8, dt);
        g.y = approach(g.y, y, 2.8, dt);
        g.s = approach(g.s, at.s, 2.8, dt);
      }
      const width = g.hw * 2 * g.s;
      g.lean = still ? 0 : Math.sin(this.t * 0.37 + g.seed * 1.3) * 0.014 * width;
      g.sink = 0;
    });

    this.draw(b);
  }

  // ------------------------------------------------------------------- draw

  private font(px: number, weight = 480) {
    this.ctx.font = `${weight} ${px}px ${this.opts.font}`;
    this.ctx.letterSpacing = "0px";
  }

  // The four ticks of the account's notes, timed as Breakout's list is: each
  // comes on in turn in the second half of the statement.
  private tick(k: number, play: number) {
    const w = clamp((play - 0.08) / 0.7);
    return clamp((w - 0.5 - k * 0.1) / 0.12);
  }

  private draw(b: Beat) {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    // The groups further off first, behind everything. Whatever runs to the
    // account goes in next, so it comes out from behind the cloud, and the
    // shadow goes under it.
    this.drawAround(b);
    if (this.v.ride > 0.01) this.drawLine(b);
    if (this.v.move > 0.01) {
      this.drawFar();
      this.drawShadow();
    }
    // The book club last, over the others on their way out of the box.
    for (let i = this.groups.length - 1; i >= 0; i--) this.drawCloud(i, b);
    if (this.v.sky > 0.01) this.drawNames();
    if (this.v.hold > 0.01) this.drawNotes(b);
    c.globalAlpha = 1;
  }

  // Ink or paper for lines and words at a height, whichever shows there.
  private inkAt(y: number, b: Beat) {
    return b.groundAt(y) === "paper" ? hour.ink : COLORS[PAPER];
  }

  // What is behind the picture between two heights, top to bottom: one band
  // for each ground. Mostly that's one. While a slide comes up, or the sky
  // closes in, its edge can be part of the way down a cloud.
  private bands(y0: number, y1: number, b: Beat) {
    const out: Band[] = [];
    const step = 6;
    let from = y0;
    let ground = b.groundAt(y0);
    for (let y = y0; y < y1; y += step) {
      const next = Math.min(y + step, y1);
      const under = b.groundAt(next);
      if (under === ground) continue;
      // Close in on the edge between the two.
      let lo = y;
      let hi = next;
      for (let k = 0; k < 6; k++) {
        const mid = (lo + hi) / 2;
        if (b.groundAt(mid) === ground) lo = mid;
        else hi = mid;
      }
      out.push({ y0: from, y1: hi, ground });
      from = hi;
      ground = under;
    }
    out.push({ y0: from, y1, ground });
    return out;
  }

  // A cloud, drawn by what's behind it. Where the edge of a slide crosses it,
  // each part of it is drawn for its own side of the edge.
  private drawCloud(i: number, b: Beat) {
    const g = this.groups[i];
    if (g.a < 0.02) return;
    const c = this.ctx;
    const half = g.hh * g.s;
    const bands = this.bands(g.y - half * (1 + 2 * SWELL) - 4, g.y + half + 2, b);
    c.globalAlpha = clamp(g.a);
    for (const band of bands) {
      if (band.ground === "none") continue;
      c.save();
      if (bands.length > 1) {
        c.beginPath();
        c.rect(0, band.y0, this.W, band.y1 - band.y0);
        c.clip();
      }
      c.translate(g.x, g.y);
      this.sheets(g, i, band.ground);
      c.restore();
    }
    c.globalAlpha = 1;
  }

  // The three sheets of a cloud, back to front, and the account on the front
  // one, drawn round the middle of the cloud. `haze` is how far the whole
  // cloud goes off toward what's behind it, for one further away, and
  // `dotHaze` how far its account's dot does, if that's further.
  private sheets(g: Group, i: number, ground: Ground, haze = 0, dotHaze = haze) {
    const c = this.ctx;
    const body = ground === "open" ? COLORS[g.hue] : ground === "paper" ? hour.ink : COLORS[PAPER];
    const behind = ground === "paper" ? hour.paper : ground === "field" ? hour.field : hour.sky;
    // White goes off into what's behind it. A color goes off into paper white,
    // and ink into the paper it's on.
    const far = ground === "paper" ? hour.paper : body === COLORS[PAPER] ? behind : COLORS[PAPER];
    // A sheet's own fade and the haze, as one step toward the same color.
    const toward = (t: number) => mix(body, far, haze ? step50(1 - (1 - t) * (1 - haze)) : t);
    const width = g.hw * 2 * g.s;
    const swell = i === 0 ? this.swell : REST;
    const lit = i === 0 ? this.lit : NONE;
    const any = Math.max(...lit);
    const tones = this.tones(i);

    c.beginPath();
    this.sheet(c, g, 0, swell);
    c.fillStyle = toward(tones[0]);
    c.fill();
    // The two in front stand on the back one's base, and what sinks below it
    // is cut off there. Anywhere else, one that breathes, swells or leans
    // past the back one's edge lies over it, as a sheet of paper would.
    const base = g.hh * g.s;
    c.save();
    c.beginPath();
    c.rect(-width, -3 * base, width * 2, 4 * base);
    c.clip();
    for (const n of [1, 2]) {
      c.beginPath();
      this.sheet(c, g, n, swell);
      c.fillStyle = toward(tones[n]);
      c.fill();
    }
    c.restore();

    // The account. Out in the opening's sky it's a hole in the cloud; after
    // that it's the mustard full stop, ringed in what's behind the cloud.
    const front = g.shape.sheets[1];
    const x = lerp(front.dx, front.swelled, swell[2]) * width + g.lean;
    const y = g.hh * g.s * (1 - front.k) + g.sink;
    const r = this.ring(g) * (1 + 0.25 * swell[2]);
    let dot = COLORS[SIGNAL];
    if (ground === "open") dot = behind;
    else if (ground === "paper" && i > 0) dot = COLORS[g.hue];
    if (dotHaze) dot = mix(dot, behind, step50(dotHaze));
    const alpha = c.globalAlpha;
    c.globalAlpha = alpha * (1 - 0.55 * (any - lit[0]));
    c.strokeStyle = behind;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.stroke();
    c.fillStyle = dot;
    c.beginPath();
    c.arc(x, y, r * 0.51, 0, TAU);
    c.fill();
    c.globalAlpha = alpha;
  }

  // How far each of cloud `i`'s sheets is faded off, back to front. On the
  // book club's, with one of the four things its account holds picked out,
  // that one's sheet goes darker and the others fade back toward the paper.
  private tones(i: number) {
    const lit = i === 0 ? this.lit : NONE;
    const any = Math.max(...lit);
    // The back sheet is the members, the middle one the roles, and the front
    // one the account: the notes' 1, 2 and 0.
    return ([FADE[0], FADE[1], 0] as const).map((base, n) => {
      const k = [1, 2, 0][n];
      return step50(base + (1 - base) * BACK_OFF * (any - lit[k]) - base * DEEPEN * lit[k]);
    });
  }

  // Adds one of a cloud's sheets to a path, as it stands now, round the
  // middle of the cloud: 0 is the back one, 1 and 2 the two in front.
  private sheet(p: CanvasPath, g: Group, n: number, swell: readonly number[]) {
    if (n === 0) {
      trace(p, outline(g, g.s, 0, this.t), 1 + SWELL * swell[0]);
      return;
    }
    const m = n - 1;
    const sheet = g.shape.sheets[m];
    const o = outline(g, g.s, 0, this.t + n * 2.3);
    // Each a touch bigger and smaller in its own time, as if breathing.
    const breath = 1 + 0.012 * Math.sin(this.t * 0.5 + m * 2.1 + g.seed);
    // Swelling, it moves in to keep a rim of the back sheet round it.
    const across = lerp(sheet.dx, sheet.swelled, swell[n]);
    trace(
      p,
      o,
      sheet.k * breath * (1 + SWELL * swell[n]),
      across * g.hw * 2 * g.s + LEAN[m] * g.lean,
      LEAN[m] * g.sink,
    );
  }

  private drawNames() {
    const c = this.ctx;
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillStyle = COLORS[PAPER];
    this.font(this.small ? 11 : 13 * Math.min(this.big, 1.25), 520);
    for (const g of this.named ? this.groups : this.groups.slice(0, 1)) {
      c.globalAlpha = this.v.sky * g.a;
      c.fillText(g.short, g.x, g.y + g.hh * g.s + (this.small ? 5 : 8));
    }
  }

  // What the group's account holds, as notes on the figure: the account on
  // the front sheet, the members as the back sheet, the roles as the middle
  // one, and the rules as the line round the cloud. Each has a leader out to
  // its name on the right, at its own height, so no two cross. The names are
  // the page's own buttons, put where notes() says; this draws the leaders
  // and the line. The names stay where the cloud rests, and the leaders
  // follow it as it hovers.
  private drawNotes(b: Beat) {
    const c = this.ctx;
    const g = this.groups[0];
    const names = this.opts.notes ?? [];
    const width = g.hw * 2 * g.s;
    const pad = (this.small ? 9 : 13) * (1 + (g.s - 1) * 0.4);
    const round = outline(g, g.s, pad, this.t);
    // On paper the lines are ink, and paper where they cross a dark sheet. On
    // a color they're paper, and the color where they cross a pale sheet.
    const ground = b.groundAt(g.y);
    const ink = this.inkAt(g.y, b);
    const across = ground === "paper" ? hour.paper : ground === "field" ? hour.field : hour.sky;
    const lit = this.lit;
    const any = Math.max(...lit);
    const middle = g.shape.sheets[0];
    const front = g.shape.sheets[1];

    // Where each note points, in the order of the list: the account's dot,
    // high on the back sheet where nothing stands in front of it, the middle
    // sheet's left shoulder, and the line round the cloud at its lower right.
    const pointsAt = (
      back: Outline,
      line: Outline,
      lean: number,
      sink: number,
      y: number,
      swell: readonly number[],
    ) => {
      let tallest = back.arcs[0];
      for (const q of back.arcs) if (q.y - q.r < tallest.y - tallest.r) tallest = q;
      const shoulder = back.arcs[1];
      const corner = line.arcs[line.arcs.length - 1];
      const fx = lerp(front.dx, front.swelled, swell[2]) * width;
      const mx = lerp(middle.dx, middle.swelled, swell[1]) * width;
      return [
        { x: g.x + fx + lean, y: y + g.hh * g.s * (1 - front.k) + sink },
        { x: g.x + tallest.x + tallest.r * 0.35, y: y + tallest.y - tallest.r * 0.55 },
        {
          x: g.x + (shoulder.x - shoulder.r * 0.2) * middle.k + mx + LEAN[0] * lean,
          y:
            y +
            (shoulder.y - shoulder.r * 0.25) * middle.k +
            back.base * (1 - middle.k) +
            LEAN[0] * sink,
        },
        {
          x: g.x + corner.x + Math.cos(0.85) * corner.r,
          y: y + corner.y + Math.sin(0.85) * corner.r,
        },
      ];
    };
    const points = pointsAt(outline(g, g.s, 0, this.t), round, g.lean, g.sink, g.y, this.swell);
    // The names go by the cloud at rest: not hovering, breathing or leaning.
    const rest = Number.isFinite(this.rest) ? this.rest : g.y;
    const line = outline(g, g.s, pad, 0, 0);
    const resting = pointsAt(outline(g, g.s, 0, 0, 0), line, 0, 0, rest, REST);
    // The names keep the order of what they point at, top to bottom.
    const gap = this.small ? 22 : 30;
    const order = [0, 1, 2, 3].sort((p, q) => resting[p].y - resting[q].y);
    const ys: number[] = [];
    order.forEach((k, n) => {
      ys[k] = n ? Math.max(resting[k].y, ys[order[n - 1]] + gap) : resting[k].y;
    });
    // If the last was pushed down past the line round the cloud, all move up.
    const over = ys[order[3]] - (rest + line.base);
    if (over > 0) for (const k of order) ys[k] -= over;
    const lx = g.x + g.hw * g.s + pad + (this.small ? 20 : 38);

    // The rules: a line round the cloud, creeping slowly round it.
    const ruleOn = this.tick(3, b.play) * this.v.hold;
    if (ruleOn > 0.01) {
      c.save();
      c.translate(g.x, g.y);
      c.globalAlpha = (0.7 + 0.3 * lit[3]) * ruleOn * (1 - 0.6 * (any - lit[3]));
      c.strokeStyle = ink;
      c.lineWidth = 1 + 0.5 * lit[3];
      c.setLineDash([3, 4]);
      c.lineDashOffset = -this.t * 2.5;
      c.beginPath();
      partway(c, round, ruleOn);
      c.stroke();
      c.restore();
    }

    const on = names.map((_, k) => this.tick(k, b.play) * this.v.hold);
    const ring = this.ring(g);
    const leaders = (color: string) => {
      c.strokeStyle = color;
      c.lineWidth = 1;
      names.forEach((_, k) => {
        if (on[k] < 0.02) return;
        const pt = points[k];
        const ex = lx - 10;
        // Out of the account's own ring, round a spot on a sheet, or off the line.
        const from = k === 0 ? ring + 1 : k === 3 ? 0 : 5 + 2 * lit[k];
        const dx = ex - pt.x;
        const dy = ys[k] - pt.y;
        const d = Math.hypot(dx, dy) || 1;
        c.globalAlpha = on[k] * (1 - 0.7 * (any - lit[k]));
        c.beginPath();
        if (k === 1 || k === 2) c.arc(pt.x, pt.y, 5 + 2 * lit[k], 0, TAU);
        c.moveTo(pt.x + (dx / d) * from, pt.y + (dy / d) * from);
        c.lineTo(ex, ys[k]);
        c.stroke();
      });
    };
    leaders(ink);
    // Over a sheet the color of the lines, a leader is drawn in the ground's
    // color, to show. Back to front, so each sheet's own color wins where it
    // stands in front.
    const tones = this.tones(0);
    for (let n = 0; n < 3; n++) {
      if (tones[n] > 0.5 && n === 0) continue;
      c.save();
      c.translate(g.x, g.y);
      c.beginPath();
      this.sheet(c, g, n, this.swell);
      c.clip();
      c.translate(-g.x, -g.y);
      leaders(tones[n] > 0.5 ? ink : across);
      c.restore();
    }

    // What the page can point at, and where it puts the names.
    if (g.a > 0.5) {
      const sheets = [0, 1, 2].map((n) => {
        const p = new Path2D();
        this.sheet(p, g, n, this.swell);
        return p;
      }) as Hits["sheets"];
      const around = new Path2D();
      trace(around, outline(g, g.s, pad + (this.small ? 10 : 8), this.t));
      this.hits = {
        x: g.x,
        y: g.y,
        sheets,
        round: around,
        dot: { x: points[0].x - g.x, y: points[0].y - g.y, r: Math.max(ring * 1.8, 14) },
      };
    } else {
      this.hits = null;
    }
    this.noteSize = this.noteSizeAt(g.s);
    this.noteAt = names.map((_, k) => ({
      x: lx,
      y: ys[k],
      on: on[k],
      lit: lit[k],
      dim: any - lit[k],
    }));
  }

  // Riding the band: the group and the web under it as weather. The band
  // was a row of app names and now names kinds of groups (SURF_KINDS in
  // copy.ts). Two lines run from under the cloud down into the band, with
  // the group's own color running along them. On the right, under the
  // account, it runs down out of the cloud into the band; on the left it runs
  // up out of the band into the cloud. The band drifts from right to left,
  // so each name gets something from the cloud as it comes in under it, and
  // sends something back up as it goes. The dots are evenly spaced and run at an even speed,
  // counted from the band so the cloud's bob doesn't move them, and they show
  // only between the cloud and the band, so none starts, stops or jumps where
  // it can be seen. Each line starts a little inside the cloud, which is
  // drawn over it, so it meets the cloud's base with no gap.
  private drawLine(b: Beat) {
    const c = this.ctx;
    const P = this.P;
    if (!P?.ride) return;
    const g = this.groups[0];
    const a = this.v.ride * g.a;
    const foot = g.y + g.hh * g.s;
    const band = P.ride.y + P.ride.h;
    if (band - foot < 6) return;
    // The left line stands under the back sheet, halfway from the middle of
    // the cloud to the foot of its first lobe; the right one under the
    // account, wherever the front sheet has leaned to.
    const first = (g.shape.lobes[0].x - g.shape.cx) * g.unit * g.s;
    const lines = [
      { x: g.x + first * 0.5, up: true },
      { x: this.account(g).x, up: false },
    ];
    const spacing = SPACING[this.small ? 0 : 1];
    const run = this.opts.reduced ? 0 : (this.t * RUN) % spacing;
    const ink = this.inkAt(g.y, b);
    for (const { x, up } of lines) {
      c.globalAlpha = a * 0.6;
      c.strokeStyle = ink;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 0.5, foot - 2);
      c.lineTo(x + 0.5, band + 2);
      c.stroke();

      c.save();
      c.beginPath();
      c.rect(x - BEAD - 2, foot, BEAD * 2 + 5, band - foot);
      c.clip();
      c.fillStyle = COLORS[SIGNAL];
      c.globalAlpha = a;
      // The ones going up are half a space out of step with the ones coming
      // down, so the two sides take turns.
      const from = band + BEAD + 1 + (up ? spacing / 2 - run : run);
      for (let y = from; y > foot - BEAD; y -= spacing) {
        c.beginPath();
        c.arc(x + 0.5, y, BEAD, 0, TAU);
        c.fill();
      }
      c.restore();
    }
  }

  // Moving day: the groups on the hosts further off, behind the book club,
  // each as pale as it is far, and coming up out of the paper as it arrives.
  private drawFar() {
    const far = this.P?.move?.far;
    if (!far) return;
    const c = this.ctx;
    c.globalAlpha = 1;
    this.far.forEach((g, k) => {
      const at = far[k];
      if (!at || g.a < 0.02) return;
      const haze = 1 - (1 - HAZE * (1 - at.d)) * g.a;
      c.save();
      c.translate(g.x, g.y);
      this.sheets(g, k + 1, "paper", step50(haze));
      c.restore();
    });
  }

  // The groups further off, each as pale as it is far, and coming up out of
  // what's behind it as it arrives. With one of the four things the book
  // club's account holds picked out, they fade further.
  private drawAround(b: Beat) {
    const c = this.ctx;
    const any = Math.max(...this.lit);
    c.globalAlpha = 1;
    this.around.forEach((g, k) => {
      const at = this.aroundAt[k];
      if (!at || g.a < 0.02) return;
      // On the opening's sky, where the groups in front have their own
      // colors, the ones further off are paper white gone off into the sky,
      // as on the sky of a part. Never on paper.
      const under = b.groundAt(g.y);
      if (under === "none" || under === "paper") return;
      const ground = under === "open" ? "sky" : under;
      const near = clamp(AROUND_HAZE[0] - AROUND_HAZE[1] * at.d);
      const shown = (1 - near) * (1 - AROUND_BACK * any) * g.a;
      c.save();
      c.translate(g.x, g.y);
      // Their dots fade further than their sheets, so the dots of the groups
      // in front are the only bright ones. In the opening's sky, where the
      // account is a hole in the cloud, it's a hole in theirs too.
      const dot = under === "open" ? 1 : step50(1 - shown * 0.7);
      this.sheets(g, k + 1, ground, step50(1 - shown), dot);
      c.restore();
    });
  }

  // Moving day: the book club's shadow on the ground, smaller and fainter
  // the higher it goes. Both plots stand on one line.
  private drawShadow() {
    const P = this.P;
    if (!P?.move) return;
    const g = this.groups[0];
    const ground = P.move.from.y;
    const above = Math.max(0, ground - (g.y + g.hh * g.s));
    const near = clamp(1 - above / (g.hh * g.s * 4));
    const c = this.ctx;
    c.globalAlpha = this.v.move * g.a * (0.08 + 0.14 * near);
    c.fillStyle = "#000";
    c.beginPath();
    c.ellipse(g.x, ground + 1, g.hw * g.s * (0.4 + 0.42 * near), this.small ? 3.5 : 5, 0, 0, TAU);
    c.fill();
  }
}
