// Liftoff's box: how the pressure builds in it, and how it bursts.
//
// The box is FriendCorp's app, drawn as a window. While the group is shut in
// it, FriendCorp makes the app worse: a line of small print comes up in the
// bar along the bottom, then a notice comes, and so on, each sooner after the
// last. Some notices are bands that come down from under the tabs. The others
// pop up over the window. The word has less room every time, from above and
// from below, so it puts on weight and swells a notch. At first it has the
// room: the window is wider than the word. Once the word has filled it, the
// word pushes it out, and the window's outline bows, all four sides a little
// further each time. What's in the window bends with it: its bars arch to
// the top and the bottom, and what's written in them keeps to its sides. In between, the pressure boils in it: the box rumbles,
// and a side bulges here and there, quick to come and go, more often and
// harder as the pressure builds. When the story moves on it cracks like a
// screen, holds dead still for an instant, and bursts: its outline in pieces,
// and each bar, band and notice thrown as a piece of its own. Color opens out
// from the horizon in the same moment, and the clouds rise out of it
// (clouds.ts).
//
// Everything here is worked out from one clock, so the page can run it
// forward, hold it, wind it back, or start it just after the burst for a
// reader who has seen it before (skip). Box.tsx is the box itself, and
// box.module.css how it reads what this writes.
//
// What changes every frame is written straight onto what it changes: the
// word, the box, and the few things in the window's inside that move. A
// value written on the slide would have every style under it worked out
// again, and there's a lot under it. Only what the slide's own styles read
// goes there, and what stays put while the window holds.

import { BANDS, NOTICES, POPUPS, SMALL_PRINT } from "./copy";

// Where the outline breaks: places round it, starting from its top left
// corner, a quarter of the way to each side. And the order its cracks show.
export const CUTS = [0.06, 0.16, 0.235, 0.33, 0.45, 0.555, 0.64, 0.73, 0.85, 0.945];
const CRACKED = [3, 7, 0, 5, 9, 2, 6, 1, 8, 4];

// The way each crack runs in from the outline: how long it is, the three
// places it turns, as how far along it is and how far it has strayed to one
// side, and a short fork off its middle turn. Both are parts of its length.
// Made up once and the same every time, so the window cracks the same way
// whichever way the clock runs.
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const FAULTS = CUTS.map((_, i) => {
  const lean = rand(i, 0) < 0.5 ? -1 : 1;
  const turns: Point[] = [1, 2, 3].map((k) => [
    k / 4 + (rand(i, k) - 0.5) * 0.14,
    lean * (k % 2 ? 1 : -0.7) * (0.1 + 0.12 * rand(i, k + 4)),
  ]);
  const fork: Point = [0.78 + 0.08 * rand(i, 8), -lean * (0.2 + 0.08 * rand(i, 9))];
  return { turns, fork, long: 46 + 70 * rand(i, 12) };
});

// The squeeze is timed for a first part this long, in ms, and stretched to
// fit whatever it's given. These are the times the app can do something to
// the box, closer together as it goes on. A small box, as on a phone, has
// fewer things done to it (copy.ts), so its times are further apart, and
// each thing can be read before the next.
const SPAN = 6500;
const EVENTS = [700, 1650, 2500, 3260, 3940, 4540, 5060, 5510, 5900, 6240];
const EVENTS_SMALL = [700, 2100, 3400, 4500, 5500];
// The ad spaces on an ad (copy.ts) pop in this long after it starts to come
// down, which takes 320 ms, and this far apart.
const AD_SPACES = { wait: 430, step: 140 };

// What it does at them: a line of small print comes up, then a notice comes,
// taking turns for as long as there are both (copy.ts). Each takes the next
// time, so there's a time for each line and each notice, and `beats` is all
// of them in order. A notice is a band or a pop-up, and each kind has its
// own list of times. What a small box has no room for never comes: its time
// is never.
function plan(small: boolean) {
  const times = small ? EVENTS_SMALL : EVENTS;
  const comes = (x: { roomy?: boolean }) => !(small && x.roomy);
  const lineAt = SMALL_PRINT.map(() => Number.POSITIVE_INFINITY);
  const noticeAt = NOTICES.map(() => Number.POSITIVE_INFINITY);
  const lines = SMALL_PRINT.flatMap((x, k) => (comes(x) ? [k] : []));
  const notices = NOTICES.flatMap((x, k) => (comes(x) ? [k] : []));
  let e = 0;
  for (let k = 0; k < Math.max(lines.length, notices.length); k++) {
    if (k < lines.length) lineAt[lines[k]] = times[e++];
    if (k < notices.length) noticeAt[notices[k]] = times[e++];
  }
  if (e > times.length) {
    throw new Error("More small print and notices than there are times for: add times");
  }
  return {
    lineAt,
    bandAt: noticeAt.filter((_, k) => NOTICES[k].kind === "band"),
    popupAt: noticeAt.filter((_, k) => NOTICES[k].kind === "popup"),
    beats: [...lineAt, ...noticeAt].filter(Number.isFinite).sort((a, b) => a - b),
  };
}
const PLANS = { roomy: plan(false), small: plan(true) };

// The burst, in ms after the story moves on: one last surge until STOP, held
// still until BURST, and everything over by END. The clouds leave at RELEASE.
const STOP = 300;
const BURST = 370;
const RELEASE = 620;
const END = 2500;
// By then everything the burst threw is out of sight (`thrown`), the sky and
// the field are open, and the words under the word haven't come on yet.
// skip() starts here.
const GONE = BURST + 720;
// For a page that runs the clock itself (scrub): how long the burst lasts,
// and when in it the clouds leave.
export const BURST_TIMES = { release: RELEASE, end: END } as const;
// How fast the clock runs when it isn't keeping time: through what's left of
// the squeeze when the story is moved on early, and back through the burst
// and the squeeze when the story goes back to the start.
const RUSH = 10;
const REWIND = 3;
const UNSQUEEZE = 14;

type Point = [number, number];

// The window's outline: where it runs, how far each of its sides bows out
// (top, right, bottom, left), and where along the side its bulge is, from
// -1 (towards where the side starts, going round from the top left) to 1.
interface Edge {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  bow: number[];
  lean: number[];
}

interface Shard {
  cx: number;
  cy: number;
  ux: number;
  uy: number;
  spin: number;
  reach: number;
}

interface Options {
  reduced: boolean;
  /** How long the first part is on screen, in ms. */
  shut: number;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const outQuart = (t: number) => 1 - (1 - t) ** 4;
const outExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
// Past its mark and back, like something slapped down. Part five's notices
// (Parts.tsx) are slapped on with it too.
export const outBack = (t: number, more: number) =>
  1 + (more + 1) * (t - 1) ** 3 + more * (t - 1) ** 2;
const n1 = (v: number) => v.toFixed(1);

// A wobble through made-up values, one at each whole x, eased from one to the
// next: -1 to 1, and the same every time, so the clock can run it either way.
// `k` picks one of many.
function noise(x: number, k: number) {
  const i = Math.floor(x);
  const f = x - i;
  return 2 * lerp(rand(i, k), rand(i + 1, k), f * f * (3 - 2 * f)) - 1;
}

// The top and the bottom are longer than the sides, and bow this much as far.
const FLAT = 0.55;

// How far the inside's bars reach past the window's straight sides, in px,
// to fill the sides where they bow. More than any side ever bows.
const REACH = 56;

// How many upright strips the window's inside is bent in. Each is straight,
// so the curve is as many short lines. At this many they're under a tenth of
// a pixel off it.
const STRIPS = 16;

// Each side of an edge is a curve from corner to corner, pulled out at its
// middle, or some way along from it where it leans. The top and the bottom
// are longer, and bow less.
function sides(r: Edge): [Point, Point, Point][] {
  const { x0, x1, y0, y1, bow, lean } = r;
  const along = (a: number, b: number, k: number) => lerp(a, b, 0.5 + 0.3 * lean[k]);
  const flat = FLAT;
  return [
    [
      [x0, y0],
      [along(x0, x1, 0), y0 - 2 * flat * bow[0]],
      [x1, y0],
    ],
    [
      [x1, y0],
      [x1 + 2 * bow[1], along(y0, y1, 1)],
      [x1, y1],
    ],
    [
      [x1, y1],
      [along(x1, x0, 2), y1 + 2 * flat * bow[2]],
      [x0, y1],
    ],
    [
      [x0, y1],
      [x0 - 2 * bow[3], along(y1, y0, 3)],
      [x0, y0],
    ],
  ];
}

// How far a side has bowed at a place along it. `side` is one of `sides`,
// `axis` the way it runs (0 across, 1 down) and `at` the place along that.
// What comes back is how far the curve is from the straight side there,
// across the way it runs: down, or to the right, is more. Past either end
// it's nothing.
function bowAt([a, c, b]: [Point, Point, Point], axis: 0 | 1, at: number) {
  const p = a[axis];
  const q = c[axis];
  const r = b[axis];
  if ((at - p) * (at - r) > 0) return 0;
  // Where along the curve that is: t in (1 - t)² p + 2 (1 - t) t q + t² r = at.
  const A = p - 2 * q + r;
  const B = 2 * (q - p);
  const C = p - at;
  let t = 0;
  if (Math.abs(A) < 1e-6) t = B ? -C / B : 0;
  else {
    const root = Math.sqrt(Math.max(0, B * B - 4 * A * C));
    const first = (-B + root) / (2 * A);
    t = first >= -1e-6 && first <= 1 + 1e-6 ? first : (-B - root) / (2 * A);
  }
  t = clamp(t);
  const u = 1 - t;
  const o = axis ? 0 : 1;
  return u * u * a[o] + 2 * u * t * c[o] + t * t * b[o] - a[o];
}

// An edge as a closed path.
function loop(r: Edge) {
  const curves = sides(r).map(([, c, b]) => `Q${n1(c[0])} ${n1(c[1])} ${n1(b[0])} ${n1(b[1])}`);
  return `M${n1(r.x0)} ${n1(r.y0)}${curves.join("")}Z`;
}

// A point on an edge: s runs once round it from the top left corner.
function edgeAt(r: Edge, s: number): Point {
  const at = (s % 1) * 4;
  const [a, c, b] = sides(r)[Math.floor(at) % 4];
  const t = at - Math.floor(at);
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
  ];
}

// A crack as it runs along a line of points: `w` wide where it started,
// narrowing to `end` at its tip, which has got `on` of the way along.
function sliver(line: Point[], on: number, w: number, end: number) {
  const at = [0];
  for (let k = 1; k < line.length; k++) {
    at.push(at[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
  }
  const reach = at[at.length - 1] * on;
  if (reach <= 0) return "";
  const run: Point[] = [line[0]];
  const far: number[] = [0];
  for (let k = 1; k < line.length; k++) {
    if (at[k] < reach) {
      run.push(line[k]);
      far.push(at[k]);
      continue;
    }
    const t = (reach - at[k - 1]) / (at[k] - at[k - 1] || 1);
    run.push([lerp(line[k - 1][0], line[k][0], t), lerp(line[k - 1][1], line[k][1], t)]);
    far.push(reach);
    break;
  }
  const left: string[] = [];
  const right: string[] = [];
  run.forEach((p, j) => {
    const a = run[Math.max(0, j - 1)];
    const b = run[Math.min(run.length - 1, j + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const half = lerp(w, end, far[j] / reach) / 2;
    const nx = (-(b[1] - a[1]) / d) * half;
    const ny = ((b[0] - a[0]) / d) * half;
    left.push(`${n1(p[0] + nx)} ${n1(p[1] + ny)}`);
    right.push(`${n1(p[0] - nx)} ${n1(p[1] - ny)}`);
  });
  return `M${left.join("L")}L${right.reverse().join("L")}Z`;
}

// Which way each band is thrown when the window bursts, across and up, and
// how far it turns, in degrees: the newest first, as they stand in the box.
const BAND_WAYS = [
  [-0.45, 0.7, -62],
  [0.92, -0.2, 78],
  [-0.85, -0.42, -18],
];

export class Pressure {
  private host: HTMLElement;
  private opts: Options;
  private box: HTMLElement;
  private word: HTMLElement;
  private probe: HTMLElement;
  private chrome: HTMLElement;
  private warp: HTMLElement;
  private tabs: HTMLElement;
  private pane: SVGPathElement;
  private rim: SVGPathElement;
  private cracks: SVGPathElement[];
  private shards: SVGPathElement[];
  private halves: HTMLElement[];
  private lines: HTMLElement[];
  private bands: HTMLElement[];
  private popups: HTMLElement[];

  // Where the opening has got to, in ms: the squeeze up to `shut`, then the
  // burst. `over` is how long it has been held at its fullest, still shut.
  private at = 0;
  private over = 0;
  private back = false;
  // A clock of the boiling's own, for when the page runs `at` (scrub), so
  // the box goes on boiling while the page is still.
  private idle = 0;
  // How far the word had swollen when the story moved on.
  private from = 0;
  private drawn = "";
  private written = new Map<string, string>();
  private scale = 1;
  // The outline the window's inside was last cut to.
  private cut = "";
  // The strips the inside is bent in: where each begins, across from the
  // middle of the box, how wide and how high they are, and how each was last
  // leaned.
  private strips: HTMLElement[] = [];
  private edges: number[] = [];
  private stripWide = 1;
  private stripHigh = 1;
  private leaned: string[] = [];
  // The tabs that are struck out.
  private struck = new Set<string>();
  // What the script moves in the window's inside, by name: in the real one
  // and in every copy. And what it last set on each.
  private parts = new Map<string, HTMLElement[]>();
  private styled = new Map<string, string>();

  // The stage and the box, measured from the page.
  private W = 1;
  private H = 1;
  private small = false;
  private cap = 1;
  private T = 2.5;
  private L = 26;
  private B = 24;
  private P = 6;
  private PT = 20;
  private PX = 60;
  private dsc = 0;
  // How wide the word is at rest, and at the moment the box bursts.
  private rest = 1;
  private hold = 1;
  // How far the bar along the bottom has risen, and how far the oldest lines
  // of small print have gone out under it, once so many lines have come up:
  // none, one, and so on to all of them. And how many it shows at once.
  private rises: number[] = SMALL_PRINT.map(() => 0).concat(0);
  private sinks: number[] = SMALL_PRINT.map(() => 0).concat(0);
  private keep = SMALL_PRINT.length;
  // The same for the bands: how far they've come down under the tabs, and how
  // far the oldest have gone out under the word, once so many have come.
  private drops: number[] = BANDS.map(() => 0).concat(0);
  private unders: number[] = BANDS.map(() => 0).concat(0);
  private shown = BANDS.length;
  // When each thing comes, for a box this size.
  private plan = PLANS.roomy;
  // Half the width of each pop-up.
  private halfOf: number[] = [];
  // The outline as it is when it bursts, in pieces.
  private broken: Shard[] = [];
  private burstPane = "";

  /** How far the sky and the field have opened out from the horizon, 0 to 1. */
  sky = 0;
  /** Whether the box has burst and the clouds are out. */
  released = false;

  /** How far the window stands over the top of the word: its top bar, its tabs and the room under them. */
  get above() {
    return this.L + this.B + this.PT;
  }

  /** Whether it is on its way back to the start, with the burst undone. */
  get rewinding() {
    return this.back;
  }

  constructor(host: HTMLElement, opts: Options) {
    const one = <T extends Element>(name: string) => {
      const el = host.querySelector<T>(`[data-box="${name}"]`);
      if (!el) throw new Error(`no ${name} in the box`);
      return el;
    };
    const all = <T extends Element>(name: string) =>
      Array.from(host.querySelectorAll<T>(`[data-box="${name}"]`));
    this.host = host;
    this.opts = opts;
    this.scale = opts.shut / SPAN;
    this.box = one("box");
    this.word = one("word");
    this.probe = one("probe");
    this.chrome = one("chrome");
    this.warp = one("warp");
    this.tabs = one("tabs");
    this.pane = one("pane");
    this.rim = one("rim");
    this.cracks = all("crack");
    this.shards = all("shard");
    this.halves = all("tag");
    this.lines = all("line");
    this.bands = all("band");
    this.popups = all("notice");
  }

  // The box's own measures, read from the page, and the pieces it breaks
  // into. Called whenever the stage changes size.
  measure(w: number, h: number) {
    this.W = w;
    this.H = h;
    this.small = w <= 560;
    // A small box has fewer things done to it, further apart, and what it
    // has no room for isn't there (box.module.css).
    this.plan = this.small ? PLANS.small : PLANS.roomy;
    if (this.small) this.box.dataset.small = "";
    else delete this.box.dataset.small;
    this.cap = this.word.offsetHeight;
    const size = getComputedStyle(this.probe);
    this.T = Number.parseFloat(size.width) || 0;
    this.L = Number.parseFloat(size.height) || 0;
    this.B = Number.parseFloat(size.paddingTop) || 0;
    this.PX = Number.parseFloat(size.paddingLeft) || 0;
    this.P = Number.parseFloat(size.marginLeft) || 0;
    this.PT = Number.parseFloat(size.marginTop) || 0;
    this.dsc = Number.parseFloat(size.paddingBottom) || 0;
    this.halfOf = this.popups.map((el) => el.offsetWidth / 2);
    // The window is as wide as the word at rest and the room at its sides,
    // until the word has filled it. The box's styles go by the same width.
    this.rest = this.posed(
      [
        ["--stretch", "0"],
        ["--press", "0"],
      ],
      () => this.word.offsetWidth,
    );
    this.host.style.setProperty("--rest", `${this.rest}px`);
    // What the app adds takes the word's room from below and from above. All
    // of it at once would leave a small box's word no room at all, so each
    // gets about a quarter of the room and shows what fits: all four lines
    // and all three bands on a wide screen, one of each on a phone. The bands
    // have the room over the word as well, which they take first. The lines
    // have a little room over the top one, which the bar's styles leave.
    const room = this.cap + this.dsc + 2 * this.P;
    const more = this.lines[0]?.parentElement;
    const lead = more
      ? Number.parseFloat(getComputedStyle(more).getPropertyValue("--lead")) || 0
      : 0;
    [this.rises, this.sinks, this.keep] = this.fit(
      [...this.lines].reverse(),
      this.plan.lineAt,
      0.34 * room,
      lead,
    );
    [this.drops, this.unders, this.shown] = this.fit(
      [...this.bands].reverse(),
      this.plan.bandAt,
      0.28 * room + this.spare,
    );
    // The word as it is at the burst, at its fullest.
    this.hold = this.posed(
      [
        ["--stretch", String(this.full())],
        ["--press", "1"],
      ],
      () => this.word.offsetWidth,
    );
    this.breakUp();
    this.copy();
    this.drawn = "";
  }

  // The copies of the window's inside that bend. The inside is all upright
  // bars, and a bar can't be bent. So it's shown as upright strips side by
  // side, each a window onto a copy of its own, and each strip is leaned to
  // the curve where it stands (lean). They reach across the window at its
  // fullest and as far past it as its bars do. Made again whenever the box
  // is measured, so the copies have what the measuring set.
  private copy() {
    const half = Math.max(this.rest + 2 * this.PX, this.hold + 2 * this.P) / 2 + this.T + REACH;
    const top = -Math.round(this.PT + this.B + this.L);
    this.stripWide = Math.ceil((2 * half) / STRIPS);
    this.stripHigh = this.cap + this.P + this.dsc + this.T - top;
    const first = -Math.round((this.stripWide * STRIPS) / 2);
    this.edges = [];
    for (let i = 0; i <= STRIPS; i++) this.edges.push(first + i * this.stripWide);
    this.strips = [];
    this.leaned = [];
    this.cut = "";
    this.parts.clear();
    this.styled.clear();
    this.gather(this.chrome);
    this.warp.replaceChildren();
    for (let i = 0; i < STRIPS; i++) {
      const strip = document.createElement("div");
      // A pixel over the next one, so no gap shows between them.
      strip.style.cssText = `left:${this.edges[i]}px;top:${top}px;width:${this.stripWide + 1}px;height:${n1(this.stripHigh)}px`;
      // The copy hangs where the real one does: from the middle of the top
      // of the word, and as high as the word.
      const hang = document.createElement("div");
      hang.style.cssText = `left:${-this.edges[i]}px;top:${-top}px;height:${this.cap}px`;
      const inside = this.chrome.cloneNode(true) as HTMLElement;
      // Only the real one is the script's to find and to throw.
      for (const el of [inside, ...inside.querySelectorAll<HTMLElement>("*")]) {
        el.removeAttribute("data-box");
        el.style.transform = "";
        el.style.opacity = "";
      }
      this.gather(inside);
      hang.append(inside);
      strip.append(hang);
      this.warp.append(strip);
      this.strips.push(strip);
    }
  }

  // What the script moves in one of the window's insides, the real one or a
  // copy: the stack of bands and its oldest band, the bar along the bottom,
  // its stack of lines and its oldest line, in each bar what keeps to its
  // start or its end, and each ad space on an ad.
  private gather(inside: HTMLElement) {
    const add = (name: string, el: Element | null | undefined) => {
      if (!(el instanceof HTMLElement)) return;
      const list = this.parts.get(name);
      if (list) list.push(el);
      else this.parts.set(name, [el]);
    };
    // In a stack the first to come is last, and the oldest is the last of
    // those that come at all.
    const oldest = (stack: Element | null | undefined, times: number[]) => {
      const kids = stack ? Array.from(stack.children) : [];
      return kids.findLast((_, k) => Number.isFinite(times[kids.length - 1 - k]));
    };
    const bands = inside.querySelector('[data-row="bands"]');
    const floor = inside.querySelector('[data-row="floor"]');
    const more = floor?.firstElementChild;
    add("bands", bands);
    add("oldest band", oldest(bands, this.plan.bandAt));
    add("floor", floor);
    add("lines", more);
    add("oldest line", oldest(more, this.plan.lineAt));
    for (const el of inside.querySelectorAll<HTMLElement>("[data-side]")) {
      add(`${el.dataset.side} ${el.closest<HTMLElement>("[data-row]")?.dataset.row}`, el);
    }
    for (const el of inside.querySelectorAll<HTMLElement>("[data-ad]")) {
      add(`ad ${el.dataset.ad}`, el);
    }
  }

  // Sets one thing on every part of that name, if it has changed.
  private set(
    name: string,
    what: "height" | "top" | "marginBottom" | "translate" | "scale" | "opacity",
    to: string,
  ) {
    const key = `${name} ${what}`;
    if (this.styled.get(key) === to) return;
    this.styled.set(key, to);
    for (const el of this.parts.get(name) ?? []) el.style[what] = to;
  }

  // The box put some way only long enough to measure it, and put back before
  // anything is painted. The window is as wide as the word makes it.
  private posed<T>(vars: [string, string][], read: () => T): T {
    // The word's own values are on the word, and the window's width is on
    // the slide.
    const all: [CSSStyleDeclaration, string, string][] = [
      ...vars.map(([name, value]): [CSSStyleDeclaration, string, string] => [
        this.word.style,
        name,
        value,
      ]),
      [this.host.style, "--hold", "100%"],
    ];
    const was = all.map(([style, name]) => style.getPropertyValue(name));
    for (const [style, name, value] of all) style.setProperty(name, value);
    const got = read();
    all.forEach(([style, name], i) => {
      if (was[i]) style.setProperty(name, was[i]);
      else style.removeProperty(name);
    });
    return got;
  }

  // Things that stack up in the window, fitted to it: the lines of small
  // print in the bar along the bottom, or the bands under the tabs, in the
  // order they come, each at its time. The window is narrowest at rest,
  // before the pressure has put weight on the word. On a phone that's
  // narrower than the longer ones. So each is set to the room the window has
  // when it comes, the word at rest under the pressure it's under then, and
  // wraps where that's too narrow. The window only gets wider after that, so
  // nothing runs past its outline and nothing has to wrap again.
  //
  // Each one takes its own height from the word's room, whatever the size of
  // the box, so the window shows as many as fit in `most`, the newest ones,
  // and always the newest one. Each one after that pushes the oldest out of
  // sight. What comes back is how far the stack has grown, and how far the
  // oldest have gone out, once so many have come: none, one, and so on to
  // all of them. And how many it shows at once. `lead` is room the stack
  // keeps over its top one, for as long as there is one.
  private fit(
    els: HTMLElement[],
    times: number[],
    most: number,
    lead = 0,
  ): [number[], number[], number] {
    const heights = els.map((el, k) => {
      // What never comes takes no room.
      if (!Number.isFinite(times[k])) return 0;
      const words = el.querySelector<HTMLElement>("[data-fit]") ?? el;
      return this.posed(
        [
          ["--stretch", "0"],
          ["--press", String(this.pressure(times[k]))],
        ],
        () => {
          words.style.maxWidth = "";
          words.style.maxWidth = `${words.offsetWidth}px`;
          return el.offsetHeight;
        },
      );
    });
    const grown = [0];
    const gone = [0];
    // The ones that have come so far, the newest last.
    const came: number[] = [];
    let all = 0;
    let keep = 0;
    for (let m = 0; m < els.length; m++) {
      if (!Number.isFinite(times[m])) {
        grown.push(grown[m]);
        gone.push(gone[m]);
        continue;
      }
      came.push(heights[m]);
      all += heights[m];
      let up = 0;
      let count = 0;
      for (let j = came.length - 1; j >= 0; j--) {
        if (count > 0 && up + came[j] > most) break;
        up += came[j];
        count++;
      }
      grown.push(up + lead);
      gone.push(all - up);
      keep = count;
    }
    return [grown, gone, keep];
  }

  // ------------------------------------------------------------ the clock

  // For a reader who has seen the box burst before (seen.ts): the clock set
  // to just after the burst, with the box gone, the sky and the field open,
  // and the clouds leaving. The page steps it on from there, opened.
  skip() {
    this.at = this.opts.shut + GONE;
    this.over = 0;
    this.back = false;
    this.drawn = "";
  }

  // Back to the very start at once: the box whole and shut, nothing in it yet.
  reset() {
    this.at = 0;
    this.over = 0;
    this.back = false;
    this.drawn = "";
  }

  // For a page that runs the clock itself, from how far down it has been
  // scrolled: the opening set to `at` ms, forward or back, and drawn as
  // step() would have drawn it then. Only the squeeze and the burst go by
  // it. While the box is shut the pressure goes on boiling in it on a clock
  // of its own, `dt` a frame, so the box isn't dead still when the page is.
  scrub(at: number, dt: number) {
    const shut = this.opts.shut;
    this.at = clamp(at, 0, shut + END);
    this.over = 0;
    this.back = false;
    this.idle += dt;
    // Wound past the end of the squeeze, the last surge starts from as far
    // as the word had swollen by then.
    if (this.at > shut) this.from = this.swell(this.pressure(this.on(shut)));
    // Past the last surge nothing boils, so there's nothing new to draw
    // until the page moves the clock.
    const boiling = this.at - shut < STOP;
    const key = `${this.at}|${boiling ? this.idle : 0}`;
    if (key === this.drawn) return;
    this.drawn = key;
    this.draw();
  }

  // Moves the opening on and draws it. `opened` is whether the story is past
  // its first part, and `held` whether the clocks are stopped.
  step(dt: number, opened: boolean, held: boolean) {
    const shut = this.opts.shut;
    if (this.opts.reduced) {
      // Nothing moves: the box at its worst, or the group out of it.
      this.at = opened ? shut + END : shut;
      this.over = 0;
    } else if (!held) {
      if (opened) {
        this.back = false;
        this.over = 0;
        // Moved on early, the rest of the squeeze goes by in a rush.
        if (this.at < shut) this.at = Math.min(shut, this.at + dt * RUSH);
        else this.at = Math.min(shut + END, this.at + dt);
      } else if (this.at > shut || this.back) {
        // Back to the start: the burst and the squeeze run backwards, fast.
        this.back = true;
        this.at -= dt * (this.at > shut ? REWIND : UNSQUEEZE);
        if (this.at <= 0) {
          this.at = 0;
          this.back = false;
        }
      } else if (this.at < shut) {
        this.at = Math.min(shut, this.at + dt);
      } else {
        this.over += dt;
      }
    }
    const key = `${this.at}|${this.over}`;
    if (key === this.drawn) return;
    this.drawn = key;
    this.draw();
  }

  // ------------------------------------------------------------- pressure

  // The timeline is written for a first part of SPAN ms. This is a time on
  // it for a time on the clock.
  private on(ms: number) {
    return ms / this.scale;
  }

  // How much pressure the box is under, 0 to 1: the same share more with
  // each thing the app does to it.
  private pressure(t: number) {
    let p = 0;
    const { beats } = this.plan;
    for (const at of beats) p += easeOut(span(t, at, at + 350));
    return beats.length ? p / beats.length : 0;
  }

  // The room over the word that the bands can take before they reach it.
  private get spare() {
    return Math.max(0, this.PT - this.P);
  }

  // A small box has less room to show it in, so the word swells further.
  private get gain() {
    return this.small ? 1.48 : 1;
  }

  // How big the outline's bulges are, for the size of the picture.
  private get big() {
    return clamp(this.W / 1240, 0.5, 1.15);
  }

  // How far the word has swollen under the pressure: a notch more with each
  // thing the app does to the box, and held there.
  private swell(press: number) {
    return 0.13 * press ** 1.4 * this.gain;
  }

  // How far the word has pushed out in the last surge, at its fullest.
  private full() {
    return 0.3 * this.gain;
  }

  // How far the window's sides bow out: more as the pressure builds, and
  // more again as the word swells against them.
  private bow(press: number, stretch: number) {
    return (7 * press ** 2 + 70 * stretch * (0.25 + 0.75 * press)) * this.big;
  }

  // The pressure boiling in the box, 0 to 1, at a time on the clock in ms.
  // Now and then it surges, quick to come and go: seldom and gently at
  // first, then more often and harder as the pressure builds. Each side of
  // the window (`k` 0 to 3, from the top round) boils on its own, and so does
  // the word (4).
  private boil(ms: number, k: number, press: number) {
    const calm = lerp(0.72, 0.2, press);
    return clamp((noise(ms / 95, 20 + k) - calm) / (1 - calm)) ** 2;
  }

  // The rumble: the whole box trembling, never the same way twice, harder as
  // the pressure builds and as it boils. Across and up in px, and a turn in
  // degrees.
  private rumble(ms: number, press: number, boil: number): [number, number, number] {
    const hard = (0.3 + 2 * press ** 2) * (0.7 + 0.6 * boil);
    const tremble = (k: number) => 0.7 * noise(ms / 42, k) + 0.3 * noise(ms / 17, k + 1);
    return [hard * tremble(30), 0.6 * hard * tremble(32), 0.08 * press * hard * tremble(34)];
  }

  // ----------------------------------------------------------------- draw

  // Writes a value where the styles read it, if it has changed: on the
  // slide, or on the one thing that reads it.
  private put(name: string, value: number | string, on: HTMLElement | SVGElement = this.host) {
    const text = typeof value === "number" ? value.toFixed(4) : value;
    if (this.written.get(name) === text) return;
    this.written.set(name, text);
    on.style.setProperty(name, text);
  }

  private draw() {
    const still = this.opts.reduced;
    // Times on the timeline: `t` in the squeeze, `tau` since the burst began.
    const shut = Math.min(this.at, this.opts.shut);
    const t = this.on(shut);
    const tau = this.at - this.opts.shut;
    const press = this.pressure(t);
    const full = this.full();
    const burst = tau >= BURST;

    let stretch = 0;
    let shake = 0;
    let jolt = 0;
    let tilt = 0;
    let pop = 1;
    let light = 0;
    let open = 0;
    let inside = 1;
    let before = 1;
    let caption = 0;
    // How far what's thrown has got, and how much of the squeeze has let go.
    let shed = 0;
    let snap = 0;
    // How much the boiling shows: all of it while the box is shut, and none
    // by the time it's held still to burst, so it bursts as it was drawn.
    let boiling = 1;
    const ms = this.at + this.over + this.idle;

    if (tau <= 0) {
      // Shut, and under pressure, swollen as far as it has built. It boils
      // and rumbles, and held at its fullest it goes on boiling.
      const boil = still ? 0 : this.boil(ms, 4, press);
      stretch = still ? 0 : this.swell(press) + 0.03 * press * this.gain * boil;
      this.from = stretch;
      if (!still) [shake, jolt, tilt] = this.rumble(ms, press, boil);
      // Each pop-up lands with a knock, each band with a smaller one, and
      // each line with a smaller one again.
      if (!still && !this.over) {
        for (const [times, knock] of [
          [this.plan.popupAt, 2.2],
          [this.plan.bandAt, 1.7],
          [this.plan.lineAt, 1.2],
        ] as const) {
          for (const at of times) {
            const since = t - at;
            if (since <= 0 || since >= 200) continue;
            shake += Math.sin(since * 0.2) * knock * (1 - since / 200);
          }
        }
      }
    } else {
      // One last surge, an instant held dead still at its fullest, and then
      // everything goes outward at once. In the surge the boiling gives way
      // to one even swell, and the rumble is at its worst until it stops.
      if (tau < STOP) stretch = lerp(this.from, full, easeOut(span(tau, 0, STOP)));
      else if (tau < BURST) stretch = full;
      else stretch = lerp(full, 1, outExpo(span(tau, BURST, 900)));
      boiling = 1 - easeOut(span(tau, 0, STOP));
      if (tau < STOP) [shake, jolt, tilt] = this.rumble(ms, 1, 1 + span(tau, 0, 200));
      // The picture takes the knock, and the word runs a little over and settles.
      const since = tau - BURST;
      if (since > 0) jolt = 8 * Math.exp(-since / 80) * Math.cos(since / 21);
      if (since > 230)
        pop = 1 + 0.05 * Math.exp(-(since - 230) / 170) * Math.sin((since - 230) / 60);
      // What's thrown leaves fast and slows as it goes, so it can be seen in the air.
      shed = easeOut(span(tau, BURST, BURST + 800));
      snap = span(tau, BURST, BURST + 60);
      inside = 1 - span(tau, BURST, BURST + 40);
      // Color comes out from the horizon as the box goes, and the letters
      // turn to paper as it gets behind them.
      open = outQuart(span(tau, BURST + 10, BURST + 640));
      light = span(tau, BURST + 20, BURST + 80);
      before = 1 - span(tau, 0, 240);
      caption = easeOut(span(tau, 1350, 2050));
    }
    this.sky = open;
    this.released = tau >= RELEASE;

    // The small print: each line that has come up lifts the bar along the
    // bottom, or pushes the oldest out under it. The bands do the same from
    // above: each one that has come down pushes the word down, or the oldest
    // out under it. The word has that much less room to stand in.
    let rise = 0;
    let sunk = 0;
    this.plan.lineAt.forEach((at, k) => {
      if (!Number.isFinite(at)) return;
      const up = easeOut(span(t, at, at + 320));
      rise += up * (this.rises[k + 1] - this.rises[k]);
      sunk += up * (this.sinks[k + 1] - this.sinks[k]);
    });
    let drop = 0;
    let under = 0;
    this.plan.bandAt.forEach((at, k) => {
      if (!Number.isFinite(at)) return;
      const down = easeOut(span(t, at, at + 320));
      drop += down * (this.drops[k + 1] - this.drops[k]);
      under += down * (this.unders[k + 1] - this.unders[k]);
    });
    // The bands take the room over the word before they push it down.
    const push = Math.max(0, drop - this.spare);
    const squash = clamp(1 - (rise + push) / (this.cap + this.dsc + 2 * this.P), 0.3, 1);

    // The word's own.
    this.put("--stretch", stretch, this.word);
    this.put("--press", press, this.word);
    this.put("--sqy", lerp(squash, 1, snap), this.word);
    this.put("--push", `${lerp(push, 0, snap).toFixed(2)}px`, this.word);
    this.put("--pop", pop, this.word);
    this.put("--light", light, this.word);
    // The whole box, rumbling and knocked.
    this.put("translate", `${shake.toFixed(2)}px ${jolt.toFixed(2)}px`, this.box);
    this.put("rotate", `${tilt.toFixed(3)}deg`, this.box);
    // The stacks in the window's inside, in the real one and every copy.
    this.set("bands", "height", `${drop.toFixed(2)}px`);
    this.set("oldest band", "marginBottom", `${(-under).toFixed(2)}px`);
    this.set("floor", "top", `${(this.cap + this.P + this.dsc - rise).toFixed(2)}px`);
    this.set("lines", "height", `${rise.toFixed(2)}px`);
    this.set("oldest line", "marginBottom", `${(-sunk).toFixed(2)}px`);
    // Once an ad is down, its ad spaces pop in one after another, each with
    // a little bounce, as the pop-ups do.
    this.plan.bandAt.forEach((at, j) => {
      const spaces = BANDS[j].spaces ?? 0;
      for (let k = 0; k < spaces; k++) {
        const from = at + AD_SPACES.wait + k * AD_SPACES.step;
        const on = Number.isFinite(at) ? span(t, from, from + 170) : 0;
        this.set(`ad ${j} ${k}`, "opacity", clamp(on * 3).toFixed(3));
        this.set(`ad ${j} ${k}`, "scale", lerp(0.6, 1, outBack(on, 1.8)).toFixed(3));
      }
    });
    // What the slide reads too.
    this.put("--inside", inside, this.pane);
    this.put("--open", open);
    this.put("--before", before);
    this.put("--cap", caption);
    // The window's bars are as wide as the window at its fullest all along,
    // and reach past its sides until it bursts. What's in them is moved to
    // where the sides are (below), which is lighter than laying them out
    // again every frame. Neither changes while the window holds.
    this.put("--hold", `${this.hold}px`);
    this.put("--ext", burst ? "0px" : `${REACH}px`);
    if (burst) this.box.dataset.burst = "";
    else delete this.box.dataset.burst;

    // Each side of the window bows in its middle with the pressure, and
    // further for as long as it boils there, where it boils pushing out at
    // some place along it.
    const bow = still ? 0 : this.bow(press, Math.min(stretch, full));
    const boils = [0, 1, 2, 3].map((k) => (still ? 0 : boiling * this.boil(ms, k, press)));
    const bows = boils.map((b) => bow + (1.5 + 6 * press) * this.big * b);
    const lean = boils.map((b, k) => clamp(3 * b) * noise(ms / 380, 40 + k));

    // The outline, for the word as wide as it is, and how far each of its
    // sides has bowed.
    const wide = burst ? this.hold : this.word.offsetWidth;
    const g = this.shape(wide, bows, lean);
    const [, right, , left] = sides(g);

    // What's written in each bar keeps to the window's sides. They're in
    // from the bars' ends by as much as the window is short of its fullest,
    // and out again by as much as they bow at the bar's height.
    const { P, PT, PX, B, L } = this;
    const fullest = Math.max(this.rest + 2 * PX, this.hold + 2 * P) / 2;
    const tuck = burst ? 0 : fullest - Math.max(this.rest + 2 * PX, wide + 2 * P) / 2;
    for (const [name, y] of [
      ["lid", -(PT + B + L / 2)],
      ["tabs", -(PT + B / 2)],
      ["bands", -PT + drop / 2],
      ["floor", this.cap + P + this.dsc - rise / 2],
    ] as const) {
      // To the half pixel, so a side that's barely stirring moves nothing.
      const half = (v: number) => `${burst ? 0 : Math.round(v * 2) / 2}px`;
      this.set(`start ${name}`, "translate", half(tuck + bowAt(left, 1, y)));
      this.set(`end ${name}`, "translate", half(bowAt(right, 1, y) - tuck));
    }

    this.drawPopups(t, tau, shed, burst, wide, left, right);
    this.drawParts(tau, shed, burst);
    this.drawFrame(tau, shed, burst, g, wide);
    // From here the window is drawn as one piece, in place of the plain
    // frame that stands in for it until the script has drawn it once.
    this.box.dataset.live = "";
  }

  // Where something thrown by the burst has got to: out fast, slowing, and
  // then down, like anything thrown. It's gone inside three quarters of a
  // second, before the clouds are far up.
  private thrown(ux: number, uy: number, reach: number, tau: number, shed: number) {
    const fall = span(tau, BURST, BURST + 720);
    const far = Math.min(this.W, this.H) * reach * 1.25 * shed;
    return {
      dx: ux * far,
      dy: uy * far + fall * fall * this.H * 0.62,
      alpha: 1 - span(tau, BURST + 540, BURST + 720),
    };
  }

  // The pop-ups: up one at a time, riding the side of the window they're
  // on as it bows, and thrown straight out from the middle of the box,
  // spinning, when it bursts. One that takes a tab away strikes it out for
  // as long as it's up, in the window's inside and in every copy of it.
  private drawPopups(
    t: number,
    tau: number,
    shed: number,
    burst: boolean,
    wide: number,
    left: [Point, Point, Point],
    right: [Point, Point, Point],
  ) {
    const high = this.cap * 1.23;
    this.popups.forEach((el, k) => {
      const n = POPUPS[k];
      const at = this.plan.popupAt[k];
      const comes = Number.isFinite(at);
      const on = !comes ? 0 : this.opts.reduced ? (t >= at ? 1 : 0) : span(t, at, at + 170);
      if (n?.strikes && this.struck.has(n.strikes) !== on > 0) {
        if (on > 0) this.struck.add(n.strikes);
        else this.struck.delete(n.strikes);
        for (const tab of this.box.querySelectorAll<HTMLElement>(`[data-tab="${n.strikes}"]`)) {
          if (on > 0) tab.dataset.struck = "";
          else delete tab.dataset.struck;
        }
      }
      if (!n || on <= 0) {
        if (el.style.opacity !== "0") el.style.opacity = "0";
        return;
      }
      // On a small box they go to its edges, off the word.
      const [nx, ny] = this.small ? n.edge : [n.x, n.y];
      // The box stands in the middle of the picture. A pop-up goes no nearer
      // the picture's edge than this, however wide the word has pushed.
      const reach = Math.max(0, this.W / 2 - (this.halfOf[k] ?? 0) - 10);
      const y = ny * high;
      const side = nx < 0 ? left : right;
      const ride = bowAt(side, 1, y);
      const x = wide / 2 + clamp(nx * wide + ride, -reach, reach);
      // And it leans as the side does there, where the side isn't upright,
      // though never by much.
      const slope = (bowAt(side, 1, y + 6) - bowAt(side, 1, y - 6)) / 12;
      let dx = 0;
      let dy = 0;
      let turn = clamp((-Math.atan(slope) * 180) / Math.PI, -6, 6);
      let alpha = clamp(on * 3);
      if (burst) {
        const vx = x - wide / 2;
        const vy = (y - high / 2) * 1.2;
        const d = Math.hypot(vx, vy) || 1;
        const went = this.thrown(vx / d, vy / d, 0.52, tau, shed);
        dx = went.dx;
        dy = went.dy;
        turn += shed * (nx >= 0 ? 1 : -1) * (110 + 40 * k);
        alpha *= went.alpha;
      }
      const pop = lerp(0.78, 1, outBack(on, 1.8));
      el.style.opacity = String(alpha);
      el.style.left = `${n1(x)}px`;
      el.style.top = `${n1(y)}px`;
      el.style.transform = `translate(-50%, -50%) translate(${n1(dx)}px, ${n1(dy)}px) rotate(${n1(turn)}deg) scale(${pop.toFixed(3)})`;
    });
  }

  // What's in the window's bars. When the box bursts each is thrown as a
  // piece of its own: each line of small print as a strip, each half of the
  // top bar, the tabs, and each band.
  private drawParts(tau: number, shed: number, burst: boolean) {
    // `lean` and `up` are how a piece stood when the window burst, where
    // that wasn't level: it leaves from there.
    const fling = (
      el: HTMLElement,
      ux: number,
      uy: number,
      turn: number,
      shown = true,
      lean = 0,
      up = 0,
    ) => {
      if (!burst) {
        if (el.style.transform) {
          el.style.transform = "";
          el.style.opacity = "";
        }
        return;
      }
      const went = this.thrown(ux, uy, 0.5, tau, shed);
      el.style.transform = `translate(${n1(went.dx)}px, ${n1(went.dy - up)}px) rotate(${n1(turn * shed + lean)}deg)`;
      el.style.opacity = shown ? String(went.alpha) : "0";
    };
    // The newest come first, so the first to come is last. Any the window
    // had no room for stay out of sight, and so do any that never came.
    const lines = this.lines.length;
    let rank = 0;
    this.lines.forEach((el, k) => {
      const side = k - (lines - 1) / 2;
      const came = Number.isFinite(this.plan.lineAt[lines - 1 - k]);
      fling(el, side * 0.5, 0.55, side * 24, came && rank < this.keep);
      if (came) rank++;
    });
    const bands = this.bands.length;
    rank = 0;
    this.bands.forEach((el, k) => {
      const [ux, uy, turn] = BAND_WAYS[k % BAND_WAYS.length];
      const came = Number.isFinite(this.plan.bandAt[bands - 1 - k]);
      fling(el, ux, uy, turn, came && rank < this.shown);
      if (came) rank++;
    });
    // The top bar was arched when the window burst, so each half of it
    // leaves tipped up toward the middle, as it stood.
    const arch = this.opts.reduced ? 0 : FLAT * this.bow(1, this.full());
    const run = Math.max(this.rest + 2 * this.PX, this.hold + 2 * this.P) / 2 + this.T;
    const tip = (Math.atan2(arch, run) * 180) / Math.PI;
    this.halves.forEach((el, k) => {
      const right = k % 2 === 1;
      fling(el, right ? 0.75 : -0.75, -0.66, right ? 34 : -42, true, right ? tip : -tip, arch / 2);
    });
    fling(this.tabs, 0.12, -1, 9);
  }

  // The window's outline, for a word so wide. While the word has room in the
  // window, that's the window at rest. After that it's as wide as the word
  // has pushed it. `bows` is how far each side bows, and `lean` where along
  // the side its bulge is.
  private shape(wide: number, bows = [0, 0, 0, 0], lean = [0, 0, 0, 0]): Edge {
    const { T, L, B, P, PT, PX, dsc, cap } = this;
    const half = Math.max(this.rest + 2 * PX, wide + 2 * P) / 2 + T;
    return {
      x0: wide / 2 - half,
      x1: wide / 2 + half,
      y0: -(PT + B + L),
      y1: cap + P + dsc + T,
      bow: bows,
      lean,
    };
  }

  // How wide things are drawn on the window, for the size of the picture.
  private get thin() {
    return clamp(this.W / 1240, 0.6, 1.1);
  }

  // The line crack `i` runs along, from `a` on the outline in towards the
  // middle of the window, and the line of its fork.
  private fault(i: number, a: Point, mx: number, my: number) {
    const { turns, fork, long: base } = FAULTS[i];
    const long = base * this.thin;
    const d = Math.hypot(mx - a[0], my - a[1]) || 1;
    const ux = (mx - a[0]) / d;
    const uy = (my - a[1]) / d;
    const to = ([along, off]: Point): Point => [
      a[0] + (ux * along - uy * off) * long,
      a[1] + (uy * along + ux * off) * long,
    ];
    const line = [a, ...turns.map(to), to([1, 0])];
    return { line, fork: [line[2], to(fork)], long: base };
  }

  // The outline as it is when it bursts, cut into its pieces. Each knows
  // which way is out, how far it's thrown and how it spins.
  private breakUp() {
    const bow = this.opts.reduced ? 0 : this.bow(1, this.full());
    const g = this.shape(this.hold, [bow, bow, bow, bow]);
    const mx = (g.x0 + g.x1) / 2;
    const my = (g.y0 + g.y1) / 2;
    this.burstPane = loop(g);
    // It breaks where it cracked, so the pieces' ends are where the cracks began.
    this.broken = CUTS.map((from, i) => {
      const next = (i + 1) % CUTS.length;
      const to = next ? CUTS[next] : CUTS[0] + 1;
      const stops = [to];
      for (let s = from; s < to; s += 0.0125) stops.push(s);
      // The corners themselves, so a piece that turns one keeps it sharp.
      for (let k = 1; k <= 4; k++) if (k / 4 > from && k / 4 < to) stops.push(k / 4);
      stops.sort((a, b) => a - b);
      const points = stops.map((s) => edgeAt(g, s));
      let cx = 0;
      let cy = 0;
      for (const p of points) {
        cx += p[0] / points.length;
        cy += p[1] / points.length;
      }
      const d = Math.hypot(cx - mx, cy - my) || 1;
      this.shards[i]?.setAttribute(
        "d",
        `M${points.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L")}`,
      );
      return {
        cx,
        cy,
        ux: (cx - mx) / d,
        uy: (cy - my) / d,
        spin: (i % 2 ? 1 : -1) * (70 + ((i * 53) % 90)),
        reach: 0.42 + ((i * 37) % 30) / 100,
      };
    });
  }

  // The window's inside is cut to its outline, so its bars end where the
  // sides are. `d` is the outline as the copies see it, from the middle of
  // the top of the word.
  private cutTo(d: string) {
    if (d === this.cut) return;
    this.cut = d;
    this.warp.style.clipPath = d ? `path("${d}")` : "none";
  }

  // The inside, bent to the outline. Each strip's top is leaned to the
  // top's curve and its bottom to the bottom's, each end of it by as much as
  // the curve is out there, and what's between is spread evenly. So a bar
  // near the top arches nearly as much as the top does, one near the bottom
  // sags with the bottom, and the word, which doesn't bend, has pushed them
  // apart in the middle.
  private lean(g: Edge, wide: number) {
    const [top, , bottom] = sides(g);
    const w = this.stripWide;
    const h = this.stripHigh;
    let up = 0;
    let down = 0;
    for (let i = 0; i <= STRIPS; i++) {
      const x = wide / 2 + this.edges[i];
      const upNext = -bowAt(top, 0, x);
      const downNext = bowAt(bottom, 0, x);
      if (i > 0) {
        // The strip's corners go to these four places. Its sides stay
        // upright, so it's the one kind of leaning that takes a box to that:
        // taller at one side than the other.
        const tall = h + up + down;
        const tallNext = h + upNext + downNext;
        const k = (tall - tallNext) / tallNext;
        const flat = !up && !down && !upNext && !downNext;
        const to = flat
          ? "none"
          : `matrix3d(${(1 + k).toFixed(6)},${((up - upNext - k * upNext) / w).toFixed(6)},0,${(k / w).toFixed(7)},0,${(tall / h).toFixed(6)},0,0,0,0,1,0,0,${(-up).toFixed(2)},0,1)`;
        if (this.leaned[i - 1] !== to) {
          this.leaned[i - 1] = to;
          this.strips[i - 1].style.transform = to;
        }
      }
      up = upNext;
      down = downNext;
    }
  }

  // The window: one piece while it holds, swelling and boiling with the
  // pressure, cracked in its last surge, and in pieces once it has burst.
  private drawFrame(tau: number, shed: number, burst: boolean, g: Edge, wide: number) {
    if (burst) {
      this.pane.setAttribute("d", this.burstPane);
      this.broken.forEach((sh, i) => {
        const el = this.shards[i];
        if (!el) return;
        const went = this.thrown(sh.ux, sh.uy, sh.reach, tau, shed);
        el.setAttribute(
          "transform",
          `translate(${n1(went.dx)} ${n1(went.dy)}) rotate(${n1(sh.spin * shed)} ${n1(sh.cx)} ${n1(sh.cy)})`,
        );
        el.style.opacity = String(went.alpha);
      });
      return;
    }
    const d = loop(g);
    this.rim.setAttribute("d", d);
    this.pane.setAttribute("d", d);
    this.cutTo(loop({ ...g, x0: g.x0 - wide / 2, x1: g.x1 - wide / 2 }));
    this.lean(g, wide);
    // In the last surge it cracks like a screen, one place after another,
    // from its outline in. Each crack shoots across it, widest where it
    // started, and the long ones fork. Held still before it bursts, they
    // open up.
    const mx = (g.x0 + g.x1) / 2;
    const my = (g.y0 + g.y1) / 2;
    const split = span(tau, STOP - 20, BURST);
    const w = 3.2 * this.thin;
    this.cracks.forEach((el, i) => {
      const from = 30 + CRACKED[i] * 24;
      const on = tau > 0 ? easeOut(span(tau, from, from + 80)) : 0;
      if (on <= 0) {
        if (el.getAttribute("d")) el.setAttribute("d", "");
        return;
      }
      const f = this.fault(i, edgeAt(g, CUTS[i]), mx, my);
      const base = w * (0.5 + 0.5 * on) * (1 + split);
      let path = sliver(f.line, on, base, w * 0.6 * split);
      if (f.long > 70) path += sliver(f.fork, span(on, 0.5, 1), base * 0.6, 0);
      el.setAttribute("d", path);
    });
  }
}
