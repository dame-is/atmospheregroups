// Liftoff's box: how the pressure builds in it, and how it bursts.
//
// While the group is shut in, FriendCorp makes the box worse: a line of small
// print comes up in the floor, then a notice is stuck over it, and so on,
// each sooner after the last. The word has less room every time, so it puts
// on weight and swells a notch. The box is one frame, not four walls, and it
// swells as one, all four sides bowing out a little further each time. In
// between, the pressure boils in it: the box rumbles, and a side bulges here
// and there, quick to come and go, more often and harder as the pressure
// builds. When the story moves on it cracks, holds dead still for an
// instant, and bursts into pieces. Color opens out from the horizon in the
// same moment, and the clouds rise out of it (clouds.ts).
//
// Everything here is worked out from one clock, so the page can run it
// forward, hold it, wind it back, or start it just after the burst for a
// reader who has seen it before (skip). Box.tsx is the box itself, and
// box.module.css how it reads what this writes.

import { NOTICES, SMALL_PRINT } from "./copy";

// Where the frame breaks: places round it, starting from its top left
// corner, a quarter of the way to each side. And the order its cracks show.
export const CUTS = [0.06, 0.16, 0.235, 0.33, 0.45, 0.555, 0.64, 0.73, 0.85, 0.945];
const CRACKED = [3, 7, 0, 5, 9, 2, 6, 1, 8, 4];

// The way each crack runs across the frame, from its inside to its outside:
// the three places it turns, as how far across it is and how far it has
// strayed to one side, and a short fork off its middle turn. Both are parts
// of the frame's thickness there. Made up once and the same every time, so
// the frame breaks along the cracks that were seen.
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
  return { turns, fork };
});

// The squeeze is timed for a first part this long, in ms, and stretched to
// fit whatever it's given. These are the times the app can do something to
// the box, closer together as it goes on.
const SPAN = 6500;
const EVENTS = [700, 1650, 2500, 3260, 3940, 4540, 5060, 5510, 5900, 6240];

// What it does at them: a line of small print comes up, then a notice goes
// on, taking turns for as long as there are both (copy.ts). Each takes the
// next time, so there's a time for each line and each notice, and BEATS is
// all of them in order.
const LINE_AT: number[] = [];
const NOTICE_AT: number[] = [];
for (let k = 0, e = 0; k < Math.max(SMALL_PRINT.length, NOTICES.length); k++) {
  if (k < SMALL_PRINT.length) LINE_AT.push(EVENTS[e++]);
  if (k < NOTICES.length) NOTICE_AT.push(EVENTS[e++]);
}
const BEATS = [...LINE_AT, ...NOTICE_AT].sort((a, b) => a - b);
if (BEATS.length > EVENTS.length) {
  throw new Error("More small print and notices than EVENTS has times for: add times to it");
}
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

// One edge of the frame: where it runs, how far each of its sides bows out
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

// Each side of an edge is a curve from corner to corner, pulled out at its
// middle, or some way along from it where it leans. The top and the bottom
// are longer, and bow less.
function sides(r: Edge): [Point, Point, Point][] {
  const { x0, x1, y0, y1, bow, lean } = r;
  const along = (a: number, b: number, k: number) => lerp(a, b, 0.5 + 0.3 * lean[k]);
  const flat = 0.55;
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
  private inside: HTMLElement;
  private lid: HTMLElement;
  private floor: HTMLElement;
  private side: HTMLElement;
  private pane: SVGPathElement;
  private rim: SVGPathElement;
  private cracks: SVGPathElement[];
  private shards: SVGPathElement[];
  private tags: HTMLElement[];
  private lines: HTMLElement[];
  private notices: HTMLElement[];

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

  // The stage and the box, measured from the page.
  private W = 1;
  private H = 1;
  private small = false;
  private cap = 1;
  private T = 10;
  private L = 24;
  private P = 4;
  private dsc = 0;
  // How far the floor has risen, and how far the oldest lines of small print
  // have gone out under it, once so many lines have come up: none, one, and
  // so on to all of them.
  private rises: number[] = SMALL_PRINT.map(() => 0).concat(0);
  private sinks: number[] = SMALL_PRINT.map(() => 0).concat(0);
  // How many lines of small print the floor shows at once.
  private keep = SMALL_PRINT.length;
  // Whether the box is too small for all of them.
  private tight = false;
  // Half the width of each notice.
  private halves: number[] = [];
  // How wide the word is at the moment the box bursts, and how deep the
  // floor is then, before any small print has come up in it.
  private hold = 1;
  private deep = 0;
  // The frame as it is when it bursts, in pieces.
  private broken: Shard[] = [];
  private burstPane = "";

  /** How far the sky and the field have opened out from the horizon, 0 to 1. */
  sky = 0;
  /** Whether the box has burst and the clouds are out. */
  released = false;

  /** Whether it is on its way back to the start, with the burst undone. */
  /** How far the frame stands over the top of the word: its lid and the gap under it. */
  get above() {
    return this.L + this.P;
  }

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
    this.inside = one("inside");
    this.lid = one("lid");
    this.floor = one("floor");
    this.side = one("side");
    this.pane = one("pane");
    this.rim = one("rim");
    this.cracks = all("crack");
    this.shards = all("shard");
    this.tags = all("tag");
    this.lines = all("line");
    this.notices = all("notice");
  }

  // The box's own measures, read from the page, and the pieces it breaks
  // into. Called whenever the stage changes size.
  measure(w: number, h: number) {
    this.W = w;
    this.H = h;
    this.small = w <= 560;
    this.cap = this.word.offsetHeight;
    this.T = this.side.offsetWidth;
    this.L = this.lid.offsetHeight;
    this.P = Math.max(0, -this.side.offsetLeft - this.T);
    this.dsc = Math.max(0, this.inside.offsetHeight - this.cap - 2 * this.P);
    this.halves = this.notices.map((el) => el.offsetWidth / 2);
    this.fitPrint();
    // The box as it is at the burst: the word at its fullest, no small print
    // counted in the floor.
    [this.hold, this.deep] = this.posed(
      [
        ["--stretch", String(this.full())],
        ["--press", "1"],
        ["--rise", "0px"],
      ],
      () => [this.word.offsetWidth, this.floor.offsetHeight],
    );
    this.breakUp();
    this.drawn = "";
  }

  // The box put some way only long enough to measure it, and put back before
  // anything is painted. The lid and the floor are as wide as the word.
  private posed<T>(vars: [string, string][], read: () => T): T {
    const style = this.host.style;
    const all: [string, string][] = [...vars, ["--hold", "100%"]];
    const was = all.map(([name]) => style.getPropertyValue(name));
    for (const [name, value] of all) style.setProperty(name, value);
    const got = read();
    all.forEach(([name], i) => {
      if (was[i]) style.setProperty(name, was[i]);
      else style.removeProperty(name);
    });
    return got;
  }

  // The small print, fitted to the floor. The floor is as wide as the word,
  // and the word is narrowest at rest, before the pressure has put weight on
  // it. On a phone that's narrower than the longer lines. So each line is
  // set to the room the floor has when it comes up, the word at rest under
  // the pressure it's under then, and wraps where that's too narrow. The box
  // only gets wider after that, so a line never runs past the frame and
  // never has to wrap again.
  private fitPrint() {
    // In the order they come up.
    const lines = [...this.lines].reverse();
    const more = lines[0]?.parentElement;
    if (!more) return;
    lines.forEach((el, k) => {
      const room = this.posed(
        [
          ["--stretch", "0"],
          ["--press", String(this.pressure(LINE_AT[k]))],
        ],
        () => more.clientWidth,
      );
      el.style.maxWidth = `${room}px`;
    });
    const heights = lines.map((el) => el.offsetHeight);
    // Every line lifts the floor by its own height, whatever the size of the
    // box. In a small box, all of them at once would leave the word no room
    // at all. So the floor shows as many as leave the word about half its
    // room, the newest ones, and each one after that pushes the oldest out
    // under it: all five on a wide screen, one or two on a phone, where the
    // longer ones wrap. Where it can't show them all the box is tight, and
    // the notices keep off the word too.
    const most = 0.56 * (this.cap + this.dsc + this.P);
    this.rises = [0];
    this.sinks = [0];
    let all = 0;
    for (let m = 0; m < lines.length; m++) {
      all += heights[m];
      // The newest lines, as many as fit, and always the newest one.
      let up = 0;
      let count = 0;
      for (let j = m; j >= 0; j--) {
        if (count > 0 && up + heights[j] > most) break;
        up += heights[j];
        count++;
      }
      this.rises.push(up);
      this.sinks.push(all - up);
      this.keep = count;
    }
    this.tight = this.keep < lines.length;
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
    for (const at of BEATS) p += easeOut(span(t, at, at + 350));
    return p / BEATS.length;
  }

  // A small box has less room to show it in, so the word swells further.
  private get gain() {
    return this.small ? 1.48 : 1;
  }

  // How big the frame's bulges are, for the size of the picture.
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

  // How far the frame's sides bow out: more as the pressure builds, and more
  // again as the word swells against them.
  private bow(press: number, stretch: number) {
    return (7 * press ** 2 + 70 * stretch * (0.25 + 0.75 * press)) * this.big;
  }

  // The pressure boiling in the box, 0 to 1, at a time on the clock in ms.
  // Now and then it surges, quick to come and go: seldom and gently at
  // first, then more often and harder as the pressure builds. Each side of
  // the frame (`k` 0 to 3, from the top round) boils on its own, and so does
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

  private put(name: string, value: number | string) {
    const text = typeof value === "number" ? value.toFixed(4) : value;
    if (this.written.get(name) === text) return;
    this.written.set(name, text);
    this.host.style.setProperty(name, text);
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
      // Each notice lands with a knock, and each line with a smaller one.
      if (!still && !this.over) {
        for (const [times, knock] of [
          [NOTICE_AT, 2.2],
          [LINE_AT, 1.2],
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

    // The small print: each line that has come up lifts the floor, or pushes
    // the oldest out under it, and the word has that much less room to stand in.
    let rise = 0;
    let sunk = 0;
    SMALL_PRINT.forEach((_, k) => {
      const up = easeOut(span(t, LINE_AT[k], LINE_AT[k] + 320));
      rise += up * (this.rises[k + 1] - this.rises[k]);
      sunk += up * (this.sinks[k + 1] - this.sinks[k]);
    });
    const squash = clamp(1 - rise / (this.cap + this.dsc + this.P), 0.3, 1);

    this.put("--stretch", stretch);
    this.put("--press", press);
    this.put("--sqy", lerp(squash, 1, snap));
    this.put("--rise", `${rise.toFixed(2)}px`);
    this.put("--sunk", `${sunk.toFixed(2)}px`);
    this.put("--shake", shake);
    this.put("--jolt", jolt);
    this.put("--tilt", tilt);
    this.put("--pop", pop);
    this.put("--light", light);
    this.put("--open", open);
    this.put("--inside", inside);
    this.put("--before", before);
    this.put("--cap", caption);
    // Once it has burst, the lid and the floor keep the width they had.
    this.put("--hold", burst ? `${this.hold}px` : "100%");
    if (burst) this.box.dataset.burst = "";
    else delete this.box.dataset.burst;

    // Each side of the frame bows in its middle with the pressure, and
    // further for as long as it boils there, where it boils pushing out at
    // some place along it.
    const bow = still ? 0 : this.bow(press, Math.min(stretch, full));
    const boils = [0, 1, 2, 3].map((k) => (still ? 0 : boiling * this.boil(ms, k, press)));
    const bows = boils.map((b) => bow + (1.5 + 6 * press) * this.big * b);
    const lean = boils.map((b, k) => clamp(3 * b) * noise(ms / 380, 40 + k));

    this.drawNotices(t, tau, shed, burst);
    this.drawPrint(tau, shed, burst);
    this.drawFrame(tau, shed, burst, rise, bow, bows, lean);
    // From here the frame is drawn as one piece, in place of the four
    // planks that stand in for it until the script has drawn it once.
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

  // The notices: slapped on one at a time, and thrown straight out from the
  // middle of the box, spinning, when it bursts.
  private drawNotices(t: number, tau: number, shed: number, burst: boolean) {
    const wide = burst ? this.hold : this.word.offsetWidth;
    const high = this.cap * 1.23;
    this.notices.forEach((el, k) => {
      const n = NOTICES[k];
      const at = NOTICE_AT[k];
      const on = this.opts.reduced ? (t >= at ? 1 : 0) : span(t, at, at + 170);
      if (!n || on <= 0) {
        if (el.style.opacity !== "0") el.style.opacity = "0";
        return;
      }
      // On a small box they go round its edges, off the word.
      const [nx, ny] = this.tight ? n.edge : [n.x, n.y];
      // The box stands in the middle of the picture. A notice goes no nearer
      // the picture's edge than this, however wide the word has pushed.
      const reach = Math.max(0, this.W / 2 - (this.halves[k] ?? 0) - 6);
      const x = wide / 2 + clamp(nx * wide, -reach, reach);
      const y = ny * high;
      let dx = 0;
      let dy = 0;
      let turn = n.turn;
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
      const slap = lerp(1.45, 1, outBack(on, 2.2));
      el.style.opacity = String(alpha);
      el.style.left = `${n1(x)}px`;
      el.style.top = `${n1(y)}px`;
      el.style.transform = `translate(-50%, -50%) translate(${n1(dx)}px, ${n1(dy)}px) rotate(${n1(turn)}deg) scale(${slap.toFixed(3)})`;
    });
  }

  // The small print and what's written on the lid. When the box bursts each
  // line and each name is thrown as a strip of its own.
  private drawPrint(tau: number, shed: number, burst: boolean) {
    this.lines.forEach((el, k) => {
      if (!burst) {
        if (el.style.transform) {
          el.style.transform = "";
          el.style.opacity = "";
        }
        return;
      }
      const side = k - (this.lines.length - 1) / 2;
      const went = this.thrown(side * 0.5, 0.55, 0.5, tau, shed);
      el.style.transform = `translate(${n1(went.dx)}px, ${n1(went.dy)}px) rotate(${n1(side * 24 * shed)}deg)`;
      // The newest come first. Any the floor had no room for stay under it.
      el.style.opacity = k < this.keep ? String(went.alpha) : "0";
    });
    this.tags.forEach((el, k) => {
      if (!burst) {
        if (el.style.transform) {
          el.style.transform = "";
          el.style.opacity = "";
        }
        return;
      }
      const right = k % 2 === 1;
      const went = this.thrown(right ? 0.75 : -0.75, -0.66, 0.5, tau, shed);
      el.style.transform = `translate(${n1(went.dx)}px, ${n1(went.dy)}px) rotate(${n1((right ? 55 : -70) * shed)}deg)`;
      el.style.opacity = String(went.alpha);
    });
  }

  // The frame's outer and inner edges, for a word so wide, with so much small
  // print come up in its floor. `bow` is how far it bows all round, and
  // `bows` and `lean` each side's own bulge, where it boils. Without them,
  // every side bows the same, in its middle.
  private shape(
    wide: number,
    rise: number,
    deep: number,
    bow: number,
    bows = [bow, bow, bow, bow],
    lean = [0, 0, 0, 0],
  ): { out: Edge; inn: Edge } {
    const { T, L, P, dsc, cap } = this;
    // The window bows a little less than the frame round it. Its bottom edge
    // only bows with the pressure, not where it boils, so it keeps off the
    // small print. It bows down in its middle (see `sides`), and starts that
    // much higher, so the frame is still behind the top line of small print
    // there.
    const within = bows.map((b, k) => 0.8 * (k === 2 ? bow : b));
    const lift = within[2] * 0.55;
    return {
      out: { x0: -P - T, x1: wide + P + T, y0: -P - L, y1: cap + P + dsc + deep, bow: bows, lean },
      inn: { x0: -P, x1: wide + P, y0: -P, y1: cap + P + dsc - rise - lift, bow: within, lean },
    };
  }

  // How wide things are drawn on the frame, for the size of the picture.
  private get thin() {
    return clamp(this.W / 1240, 0.6, 1.1);
  }

  // The line crack `i` runs along, from `a` on the frame's inside edge to `b`
  // on its outside one, and the line of its fork. Where the frame is thin, a
  // crack strays to the side as far as it would where the frame is a little
  // thicker, so it still reads as a crack and not a cut.
  private fault(i: number, a: Point, b: Point) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const long = Math.hypot(dx, dy) || 1;
    const wide = Math.max(long, 26 * this.thin) / long;
    const to = ([along, off]: Point): Point => [
      a[0] + dx * along - dy * off * wide,
      a[1] + dy * along + dx * off * wide,
    ];
    const { turns, fork } = FAULTS[i];
    const line = [a, ...turns.map(to), b];
    return { line, fork: [line[2], to(fork)], long };
  }

  // The frame as it is when it bursts, cut into its pieces. Each knows which
  // way is out, how far it's thrown and how it spins.
  private breakUp() {
    const g = this.shape(
      this.hold,
      this.rises[SMALL_PRINT.length],
      this.deep,
      this.opts.reduced ? 0 : this.bow(1, this.full()),
    );
    const mx = (g.out.x0 + g.out.x1) / 2;
    const my = (g.out.y0 + g.out.y1) / 2;
    this.burstPane = loop(g.inn);
    // It breaks where it cracked, so the pieces' ends are the cracks.
    const cut = CUTS.map((s, i) => this.fault(i, edgeAt(g.inn, s), edgeAt(g.out, s)).line);
    this.broken = CUTS.map((from, i) => {
      const next = (i + 1) % CUTS.length;
      const to = next ? CUTS[next] : CUTS[0] + 1;
      const stops = [to];
      for (let s = from; s < to; s += 0.0125) stops.push(s);
      // The corners themselves, so a piece that turns one keeps it sharp.
      for (let k = 1; k <= 4; k++) if (k / 4 > from && k / 4 < to) stops.push(k / 4);
      stops.sort((a, b) => a - b);
      const outer = stops.map((s) => edgeAt(g.out, s));
      const inner = stops.map((s) => edgeAt(g.inn, s)).reverse();
      const points = outer.concat(cut[next].slice(1, -1).reverse(), inner, cut[i].slice(1, -1));
      let cx = 0;
      let cy = 0;
      for (const p of points) {
        cx += p[0] / points.length;
        cy += p[1] / points.length;
      }
      const d = Math.hypot(cx - mx, cy - my) || 1;
      this.shards[i]?.setAttribute(
        "d",
        `M${points.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L")}Z`,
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

  // The frame: one piece while it holds, swelling and boiling with the
  // pressure, cracked in its last surge, and in pieces once it has burst.
  private drawFrame(
    tau: number,
    shed: number,
    burst: boolean,
    rise: number,
    bow: number,
    bows: number[],
    lean: number[],
  ) {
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
    const deep = Math.max(0, this.floor.offsetHeight - rise);
    const g = this.shape(this.word.offsetWidth, rise, deep, bow, bows, lean);
    this.rim.setAttribute("d", loop(g.out) + loop(g.inn));
    this.pane.setAttribute("d", loop(g.inn));
    // In the last surge it cracks, one place after another, from the inside
    // out. Each crack shoots across the frame, widest where it started, and
    // the long ones fork. Held still before it bursts, they open up.
    const split = span(tau, STOP - 20, BURST);
    const w = 3.2 * this.thin;
    this.cracks.forEach((el, i) => {
      const from = 30 + CRACKED[i] * 24;
      const on = tau > 0 ? easeOut(span(tau, from, from + 80)) : 0;
      if (on <= 0) {
        if (el.getAttribute("d")) el.setAttribute("d", "");
        return;
      }
      const f = this.fault(i, edgeAt(g.inn, CUTS[i]), edgeAt(g.out, CUTS[i]));
      const base = w * (0.5 + 0.5 * on) * (1 + split);
      let d = sliver(f.line, on, base, w * 0.6 * split);
      if (f.long > 70 * this.thin) {
        d += sliver(f.fork, span(on, 0.5, 1), base * 0.6, 0);
      }
      el.setAttribute("d", d);
    });
  }
}
