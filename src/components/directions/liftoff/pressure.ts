// Liftoff's box: how the pressure builds in it, and how it bursts.
//
// The box is FriendCorp's app, drawn as a window, and the group is shut in
// it, as the heading of the app's page of groups. Nothing is done to it from
// outside: the group is what pushes. It shoves, each time sooner after the
// last and harder, and after each shove the heading is bigger and heavier,
// and squeezed narrower to fit. At first it has the room. As it grows it
// pushes the list under it down against the window's bottom and crushes it
// flat there, crushes the button beside it against the right side, and the
// menu down the side against the left, each down to a sliver. Nothing leaves
// the window. Once the heading has filled it, at its full size, it pushes the
// window out, and the window's outline bows, all four sides a little further
// each time. What's in the window bends with it: its bars arch to the top
// and the bottom, and what's written in them keeps to its sides. In
// between, the pressure boils in it: the box rumbles, and a side bulges here
// and there, quick to come and go, more often and harder as the pressure
// builds. When the story moves on it cracks like a screen, holds dead still
// for an instant, and bursts: its outline in pieces, and the two halves of
// its top bar, its toolbar and what the heading crushed each thrown as a
// piece of their own. Color opens
// out from the horizon in the same moment, and the clouds rise out of it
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
// fit whatever it's given. These are the times the group shoves, closer
// together as it goes on, and how long a shove takes to go out and come back
// to where it settles.
const SPAN = 6500;
const BEATS = [700, 1650, 2500, 3260, 3940, 4540, 5060, 5510, 5900, 6240];
const SHOVE = 420;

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
// How fast the clock runs when it isn't keeping time: through what's left of
// the squeeze when the story is moved on early, and back through the burst
// and the squeeze when the story goes back to the start.
const RUSH = 10;
// With reduced motion, how far into the squeeze the still picture of the box is.
const STILL = 0.72;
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
const n1 = (v: number) => v.toFixed(1);

// A wobble through made-up values, one at each whole x, eased from one to the
// next: -1 to 1, and the same every time, so the clock can run it either way.
// `k` picks one of many.
function noise(x: number, k: number) {
  const i = Math.floor(x);
  const f = x - i;
  return 2 * lerp(rand(i, k), rand(i + 1, k), f * f * (3 - 2 * f)) - 1;
}

// A shove, `since` ms after it began on the timeline, 0 to 1: out fast, and
// back more slowly.
function shove(since: number) {
  if (since <= 0 || since >= SHOVE) return 0;
  return since < 70 ? easeOut(since / 70) : (1 - span(since, 70, SHOVE)) ** 2;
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

// How many bands the menu is bent in, one over another. Each is mapped onto
// the window's shape where it stands, so the side's curve is as many short
// lines. At this many they're within a third of a pixel of it.
const BANDS = 10;

// A rectangle `w` by `h` mapped onto the four corners of `q` (top left, top
// right, bottom right, bottom left, from its own top left), as a transform:
// the one that takes a square to any four-sided shape, scaled to the
// rectangle.
function toQuad(w: number, h: number, q: Point[]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + k * y3;
  const f = (v: number) => v.toFixed(6);
  return `matrix3d(${f(a / w)},${f(d / w)},0,${f(g / w)},${f(b / h)},${f(e / h)},0,${f(k / h)},0,0,1,0,${x0.toFixed(2)},${y0.toFixed(2)},0,1)`;
}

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

export class Pressure {
  private host: HTMLElement;
  private opts: Options;
  private box: HTMLElement;
  private word: HTMLElement;
  private probe: HTMLElement;
  private chrome: HTMLElement;
  private warp: HTMLElement;
  private bendBox: HTMLElement;
  private tabs: HTMLElement;
  private gauge: HTMLElement;
  private action: HTMLElement | null;
  private side: HTMLElement | null;
  private feed: HTMLElement | null;
  private pane: SVGPathElement;
  private rim: SVGPathElement;
  private cracks: SVGPathElement[];
  private shards: SVGPathElement[];
  private halves: HTMLElement[];

  // Where the opening has got to, in ms: the squeeze up to `shut`, then the
  // burst. `over` is how long it has been held at its fullest, still shut.
  private at = 0;
  private over = 0;
  private back = false;
  // How far the word had swollen, and how big the heading had grown, when
  // the story moved on.
  private from = 0;
  private fromK = 1;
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
  // The bands the menu is bent in: each band, what hangs in it, where it
  // starts down the box and how tall it is, and what was last written on it.
  private bands: {
    band: HTMLElement;
    hang: HTMLElement;
    top: number;
    high: number;
    was: string;
  }[] = [];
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
  private dsc = 0;
  // The app: how wide it is inside at rest, how wide its menu is, the room
  // round the page, how tall the heading's capitals are at rest and how big
  // that is beside the word's, and the button's size.
  private AW = 600;
  private SW = 150;
  private GAP = 20;
  private HS = 24;
  private k0 = 0.15;
  private actionW = 0;
  // How thin what the word crushes gets, and how big the list is uncrushed.
  private crush = 4;
  private feedW = 1;
  private feedH = 1;
  private actionH = 0;
  // How wide the word is at the moment the box bursts.
  private hold = 1;
  // The outline as it is when it bursts, in pieces.
  private broken: Shard[] = [];
  private burstPane = "";

  /** How far the sky and the field have opened out from the horizon, 0 to 1. */
  sky = 0;
  /** Whether the box has burst and the clouds are out. */
  released = false;

  /** How far the window stands over the top of the word: its top bar, its toolbar and the room under them. */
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
    this.bendBox = one("bend");
    this.tabs = one("tabs");
    this.gauge = one("gauge");
    this.action = host.querySelector<HTMLElement>('[data-part="action"]');
    this.side = host.querySelector<HTMLElement>('[data-part="side"]');
    this.feed = host.querySelector<HTMLElement>('[data-part="feed"]');
    this.pane = one("pane");
    this.rim = one("rim");
    this.cracks = all("crack");
    this.shards = all("shard");
    this.halves = all("tag");
  }

  // The box's own measures, read from the page, and the pieces it breaks
  // into. Called whenever the stage changes size.
  measure(w: number, h: number) {
    this.W = w;
    this.H = h;
    this.small = w <= 560;
    this.cap = this.word.offsetHeight;
    const size = getComputedStyle(this.probe);
    this.T = Number.parseFloat(size.width) || 0;
    this.L = Number.parseFloat(size.height) || 0;
    this.B = Number.parseFloat(size.paddingTop) || 0;
    this.P = Number.parseFloat(size.marginLeft) || 0;
    this.PT = Number.parseFloat(size.marginTop) || 0;
    this.dsc = Number.parseFloat(size.paddingBottom) || 0;
    const app = getComputedStyle(this.gauge);
    this.AW = Number.parseFloat(app.width) || 0;
    this.SW = Number.parseFloat(app.height) || 0;
    this.GAP = Number.parseFloat(app.paddingLeft) || 0;
    this.HS = Number.parseFloat(app.paddingTop) || 0;
    this.k0 = clamp(this.HS / Math.max(1, this.cap), 0.04, 1);
    this.actionW = this.action?.offsetWidth ?? 0;
    this.actionH = this.action?.offsetHeight ?? 0;
    this.crush = Number.parseFloat(app.marginLeft) || 0;
    this.feedW = this.feed?.offsetWidth || 1;
    this.feedH = this.feed?.offsetHeight || 1;
    // The word as it is at the burst, at its fullest.
    this.hold = this.posed(
      [
        ["--stretch", String(this.full())],
        ["--press", "1"],
        ["--w0", "25"],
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
    const half = this.fullest / 2 + this.T + REACH;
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
    // The menu's own copies, in bands down the page from the toolbar to the
    // window's bottom. Each copy hangs where the real one does.
    this.bendBox.replaceChildren();
    this.bands = [];
    if (!this.side) return;
    const page = -this.PT;
    const high = (this.cap + this.P + this.dsc - page) / BANDS;
    for (let i = 0; i < BANDS; i++) {
      const y = page + i * high;
      const band = document.createElement("div");
      // A pixel over the next one, so no seam shows between them.
      band.style.cssText = `top:${n1(y)}px;height:${n1(high + 1)}px`;
      const hang = document.createElement("div");
      hang.style.cssText = `top:${n1(-y)}px;height:${this.cap}px`;
      const menu = this.side.cloneNode(true) as HTMLElement;
      for (const el of [menu, ...menu.querySelectorAll<HTMLElement>("*")]) {
        el.style.transform = "";
        el.style.opacity = "";
      }
      hang.append(menu);
      band.append(hang);
      this.bendBox.append(band);
      this.gather(hang);
      this.bands.push({ band, hang, top: y, high: high + 1, was: "" });
    }
  }

  // What the script moves in one of the window's insides, the real one or a
  // copy: in each bar what keeps to its start or its end, and the menu and
  // what's on the page.
  private gather(inside: HTMLElement) {
    const add = (name: string, el: Element | null | undefined) => {
      if (!(el instanceof HTMLElement)) return;
      const list = this.parts.get(name);
      if (list) list.push(el);
      else this.parts.set(name, [el]);
    };
    for (const el of inside.querySelectorAll<HTMLElement>("[data-side]")) {
      add(`${el.dataset.side} ${el.closest<HTMLElement>("[data-row]")?.dataset.row}`, el);
    }
    for (const el of inside.querySelectorAll<HTMLElement>("[data-part]")) {
      if (el.dataset.part) add(el.dataset.part, el);
    }
  }

  // Sets one thing on every part of that name, if it has changed.
  private set(name: string, what: "translate" | "width" | "scale", to: string) {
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

  // Back to the very start at once: the box whole and shut, the word at rest.
  reset() {
    this.at = 0;
    this.over = 0;
    this.back = false;
    this.drawn = "";
  }

  // Moves the opening on and draws it. `opened` is whether the story is past
  // its first part, and `held` whether the clocks are stopped.
  step(dt: number, opened: boolean, held: boolean) {
    const shut = this.opts.shut;
    if (this.opts.reduced) {
      // Nothing moves: the box well on in the squeeze, with the heading big
      // and the app crushed round it, or the group out of it.
      this.at = opened ? shut + END : shut * STILL;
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
  // each shove.
  private pressure(t: number) {
    let p = 0;
    for (const at of BEATS) p += easeOut(span(t, at, at + 350));
    return p / BEATS.length;
  }

  // How hard the group is shoving now, 0 to 1: harder with each shove.
  private shoving(t: number) {
    let p = 0;
    BEATS.forEach((at, k) => {
      p += shove(t - at) * lerp(0.4, 1, k / (BEATS.length - 1));
    });
    return p;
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
  // shove, and held there.
  private swell(press: number) {
    return 0.2 * press ** 1.6 * this.gain;
  }

  // How far the word has pushed out in the last surge, at its fullest.
  private full() {
    return 0.34 * this.gain;
  }

  // How big the heading has grown beside the word's full size: from its own
  // size at rest, a notch with each shove, to the word's own by the time most
  // of the pressure has built.
  private grown(press: number) {
    return lerp(this.k0, 1, clamp(press / 0.8) ** 1.2);
  }

  // How wide the window is inside at its fullest: the app at rest, or the
  // word at the burst with the padding round it and what it crushed at its
  // sides.
  private get fullest() {
    return Math.max(this.AW, this.hold + 2 * this.P + 2 * this.crush);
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
    // How far what's thrown has got.
    let shed = 0;
    // How much the boiling shows: all of it while the box is shut, and none
    // by the time it's held still to burst, so it bursts as it was drawn.
    let boiling = 1;
    // How hard the group is shoving, while the box is shut.
    let force = 0;
    // How big the heading is beside the word's full size.
    let k = 1;
    const ms = this.at + this.over;

    if (tau <= 0) {
      // Shut, and under pressure, swollen as far as it has built, and
      // further for as long as a shove lasts. It boils and rumbles, and held
      // at its fullest it goes on boiling.
      const boil = still ? 0 : this.boil(ms, 4, press);
      force = still ? 0 : this.shoving(t);
      stretch = still
        ? this.swell(press)
        : this.swell(press) + (0.03 * press * boil + 0.07 * force) * this.gain;
      // The heading grows a notch with each shove, and further for as long
      // as the shove lasts.
      const kRest = this.grown(press);
      k = Math.min(1, kRest + 0.07 * force * (1 - kRest) + 0.012 * force);
      this.from = stretch;
      this.fromK = k;
      if (!still) [shake, jolt, tilt] = this.rumble(ms, press, boil);
    } else {
      // One last surge, an instant held dead still at its fullest, and then
      // everything goes outward at once. In the surge the boiling gives way
      // to one even swell, and the rumble is at its worst until it stops.
      if (tau < STOP) stretch = lerp(this.from, full, easeOut(span(tau, 0, STOP)));
      else if (tau < BURST) stretch = full;
      else stretch = lerp(full, 1, outExpo(span(tau, BURST, 900)));
      k = lerp(this.fromK, 1, easeOut(span(tau, 0, STOP)));
      boiling = 1 - easeOut(span(tau, 0, STOP));
      if (tau < STOP) [shake, jolt, tilt] = this.rumble(ms, 1, 1 + span(tau, 0, 200));
      // The picture takes the knock, and the word runs a little over and settles.
      const since = tau - BURST;
      if (since > 0) jolt = 8 * Math.exp(-since / 80) * Math.cos(since / 21);
      if (since > 230)
        pop = 1 + 0.05 * Math.exp(-(since - 230) / 170) * Math.sin((since - 230) / 60);
      // What's thrown leaves fast and slows as it goes, so it can be seen in the air.
      shed = easeOut(span(tau, BURST, BURST + 800));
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

    // The word's own. A heading starts at an ordinary width, and is
    // squeezed narrower as it grows, to the narrowest by its full size.
    const grow = clamp((k - this.k0) / (1 - this.k0));
    this.put("--stretch", stretch, this.word);
    this.put("--press", press, this.word);
    this.put("--w0", lerp(100, 25, grow ** 0.8), this.word);
    this.put("--light", light, this.word);
    // The whole box, rumbling and knocked.
    this.put("translate", `${shake.toFixed(2)}px ${jolt.toFixed(2)}px`, this.box);
    this.put("rotate", `${tilt.toFixed(3)}deg`, this.box);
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

    // Each side of the window bows in its middle with the pressure, further
    // for as long as a shove lasts, and further again for as long as it boils
    // there, where it boils pushing out at some place along it.
    const bow = still
      ? 0
      : this.bow(press, Math.min(stretch, full)) + (3 + 12 * press) * this.big * force;
    const boils = [0, 1, 2, 3].map((k) => (still ? 0 : boiling * this.boil(ms, k, press)));
    const bows = boils.map((b) => bow + (1.5 + 6 * press) * this.big * b);
    const lean = boils.map((b, k) => clamp(3 * b) * noise(ms / 380, 40 + k));

    // The app, laid out round the heading as big as it is. Across, from the
    // window's left side: the menu, some room, the heading, a gap, the button
    // and some room again. The room and the gap are less as the heading
    // grows. While it all fits, the window is as wide as the app at rest.
    // When the heading needs more, it crushes the button against the right
    // side first, down to a sliver, then the menu against the left side, and
    // only then pushes the window out. `wide` is how wide the word is laid
    // out, and the heading is that drawn smaller.
    const { P, PT, B, L } = this;
    const wide = burst ? this.hold : this.word.offsetWidth;
    const room = lerp(this.GAP, P, grow ** 2);
    const crush = this.crush;
    const button = this.actionW > 0;
    const gap = button ? room * (1 - grow) : 0;
    let deficit = this.SW + 2 * room + k * wide + gap + this.actionW - this.AW;
    let menu = this.SW;
    let buttonW = this.actionW;
    let inner = this.AW;
    if (deficit > 0) {
      buttonW = Math.max(button ? crush : 0, this.actionW - deficit);
      deficit -= this.actionW - buttonW;
      menu = Math.max(crush, this.SW - deficit);
      deficit -= this.SW - menu;
      inner = this.AW + Math.max(0, deficit);
    }
    if (burst) inner = this.fullest;
    const left0 = wide / 2 - inner / 2;
    // Where the heading goes: beside the menu and the room, and near the top
    // of the page. Once it's out, where it was laid out, running a little
    // over its size as it lands.
    const hx = burst ? 0 : left0 + menu + room;
    const hy = burst ? 0 : lerp(room * 0.6 - PT, 0, grow);
    this.put("--wx", `${(hx + (k * wide * (1 - pop)) / 2).toFixed(2)}px`, this.word);
    this.put("--wy", `${hy.toFixed(2)}px`, this.word);
    this.put("--wk", (k * pop).toFixed(4), this.word);

    // The outline, for the window as wide as it is, and how far each of its
    // sides has bowed.
    const g = this.shape(wide, inner, bows, lean);
    const [, right, , left] = sides(g);

    // What's written in each bar keeps to the window's sides. They're in
    // from the bars' ends by as much as the window is short of its fullest,
    // and out again by as much as they bow at the bar's height.
    const tuck = burst ? 0 : (this.fullest - inner) / 2;
    for (const [name, y] of [
      ["lid", -(PT + B + L / 2)],
      ["tabs", -(PT + B / 2)],
    ] as const) {
      // To the half pixel, so a side that's barely stirring moves nothing.
      const half = (v: number) => `${burst ? 0 : Math.round(v * 2) / 2}px`;
      this.set(`start ${name}`, "translate", half(tuck + bowAt(left, 1, y)));
      this.set(`end ${name}`, "translate", half(bowAt(right, 1, y) - tuck));
    }

    // The menu, on the window's left side as wide as the heading has left
    // it, and what's in it squeezed to fit. It bends with the side (bend).
    if (!burst) {
      // From the middle of the box, as the copies are placed.
      const px = (v: number) => `${Math.round(v * 2) / 2}px`;
      const mid = wide / 2;
      // It reaches just under the outline's stroke, so no gap shows there.
      const under = this.T;
      this.set("side", "translate", `${px(left0 - under - mid)} 0px`);
      this.set("side", "width", px(menu + under));
      this.set("menu", "translate", `${px(under)} 0px`);
      this.bend(g, wide, left0 - under, left0 + menu);
      this.set("menu", "scale", `${(menu / this.SW).toFixed(4)} 1`);
      // The button, against the window's right side, squeezed as the
      // heading crushes it there. It keeps to the side as it bows.
      if (button) {
        const edge = left0 + inner - room + bowAt(right, 1, hy + this.HS / 2);
        this.set(
          "action",
          "translate",
          `${px(edge - this.actionW - mid)} ${px(hy + (this.HS - this.actionH) / 2)}`,
        );
        this.set("action", "scale", `${(buttonW / this.actionW).toFixed(4)} 1`);
      }
      // The list, pushed down under the heading as it grows until it's
      // against the window's bottom, and then crushed there, flatter with
      // every shove. It's squeezed across too, if the window is narrower.
      const floor = this.cap + this.dsc;
      const top = hy + k * (this.cap + this.dsc) + room * 0.8;
      const fits = floor - top >= this.feedH;
      const tall = fits ? this.feedH : Math.max(crush, floor - top);
      const across = clamp((left0 + inner - room - hx) / this.feedW, 0.2, 1);
      this.set("feed", "translate", `${px(hx - mid)} ${px(fits ? top : floor - tall)}`);
      this.set("feed", "scale", `${across.toFixed(4)} ${(tall / this.feedH).toFixed(4)}`);
    }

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

  // What's in the window. When the box bursts each is thrown as a piece of
  // its own: each half of the top bar, the toolbar, and what the word
  // crushed.
  private drawParts(tau: number, shed: number, burst: boolean) {
    // `lean` and `up` are how a piece stood when the window burst, where
    // that wasn't level: it leaves from there.
    const fling = (el: HTMLElement, ux: number, uy: number, turn: number, lean = 0, up = 0) => {
      if (!burst) {
        if (el.style.transform) {
          el.style.transform = "";
          el.style.opacity = "";
        }
        return;
      }
      const went = this.thrown(ux, uy, 0.5, tau, shed);
      el.style.transform = `translate(${n1(went.dx)}px, ${n1(went.dy - up)}px) rotate(${n1(turn * shed + lean)}deg)`;
      el.style.opacity = String(went.alpha);
    };
    // The top bar was arched when the window burst, so each half of it
    // leaves tipped up toward the middle, as it stood.
    const arch = this.opts.reduced ? 0 : FLAT * this.bow(1, this.full());
    const run = this.fullest / 2 + this.T;
    const tip = (Math.atan2(arch, run) * 180) / Math.PI;
    this.halves.forEach((el, k) => {
      const right = k % 2 === 1;
      fling(el, right ? 0.75 : -0.75, -0.66, right ? 34 : -42, right ? tip : -tip, arch / 2);
    });
    fling(this.tabs, 0.12, -1, 9);
    // What the word crushed goes too: the menu off to the left, the button
    // off to the right, and the list down under the word.
    if (this.side) fling(this.side, -1, -0.15, -24);
    if (this.action) fling(this.action, 1, -0.3, 40);
    if (this.feed) fling(this.feed, 0.15, 0.9, 7);
  }

  // The window's outline, `inner` wide inside, round a word laid out `wide`
  // wide. `bows` is how far each side bows, and `lean` where along the side
  // its bulge is.
  private shape(wide: number, inner: number, bows = [0, 0, 0, 0], lean = [0, 0, 0, 0]): Edge {
    const { T, L, B, P, PT, dsc, cap } = this;
    const half = inner / 2 + T;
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
    const g = this.shape(this.hold, this.fullest, [bow, bow, bow, bow]);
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
    this.bendBox.style.clipPath = this.warp.style.clipPath;
  }

  // The menu, bent to the window's shape: each band of it mapped onto where
  // the window puts its corners. Down, as the strips put a point (lean): its
  // top arched with the top and its bottom with the bottom. Across, it keeps
  // to the window's left side as that bows, all the way at its left edge and
  // not at all at its right, which is against the heading. `from` and `to`
  // are where it runs across the box.
  private bend(g: Edge, wide: number, from: number, to: number) {
    const [top, , bottom, left] = sides(g);
    const run = Math.max(1, to - from);
    const head = -Math.round(this.PT + this.B + this.L);
    const h = this.stripHigh;
    const at = (x: number, y: number): Point => {
      const up = -bowAt(top, 0, x);
      const down = bowAt(bottom, 0, x);
      return [
        x + bowAt(left, 1, y) * (1 - (x - from) / run),
        y - up + ((y - head) * (up + down)) / h,
      ];
    };
    const mid = wide / 2;
    for (const b of this.bands) {
      const q = [
        at(from, b.top),
        at(to, b.top),
        at(to, b.top + b.high),
        at(from, b.top + b.high),
      ].map(([x, y]): Point => [x - from, y - b.top]);
      const write = `${n1(from - mid)}|${n1(run)}|${toQuad(run, b.high, q)}`;
      if (write === b.was) continue;
      b.was = write;
      b.band.style.left = `${n1(from - mid)}px`;
      b.band.style.width = `${n1(run)}px`;
      b.hang.style.left = `${n1(mid - from)}px`;
      b.band.style.transform = toQuad(run, b.high, q);
    }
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
