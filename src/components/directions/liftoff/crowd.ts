// Liftoff's people: a couple of hundred dots on one canvas laid over all the
// slides, so they carry on from one statement to the next. They come from
// Orbit: the same made-up groups, each a loose spiral of members round its
// account, and the same apps. Here they act out Breakout's statements. They
// burst out of the box and gather as groups in the sky, then the book club
// holds still, rides along the band of apps, and has the apps go round it.
//
// No libraries. Every frame is O(n) in people. The page runs the clock and
// calls step(); this only knows where everyone should be and draws them.

import { APPS, GROUPS } from "../orbit/data";
import { glyph } from "../orbit/glyph";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Where things are on the stage, measured from the page.
export interface Places {
  /** The box while it's shut. The people start inside it. */
  box: Rect;
  /** The open sky over the word, once the group is out. */
  sky: Rect;
  /** Where the book club sits under "No more starting over." */
  hold: Rect;
  /** The room over the band of apps, which the book club rides along. */
  ride: Rect;
  /** Where the book club sits while the apps go round it. */
  orbit: Rect;
}

// What is behind a point of the picture, which says how a dot there is
// drawn. Paper takes ink. The opening's sky and field take the groups' own
// colors: that is where the picture turns from black and white to color. A
// field of one color, in the statements after it, takes paper. On the doors
// nobody is drawn.
export type Ground = "paper" | "open" | "dark" | "none";

export interface Beat {
  /** The slide showing, from 0. */
  scene: number;
  /** How far out of the box the group is, 0 to 1. */
  out: number;
  /** How far the slide's own animation has run, 0 to 1. */
  play: number;
  /** How far through its time on screen the slide is, 0 to 1. */
  story: number;
  /** Whether the clocks are stopped, by a press held on the picture. */
  held: boolean;
  groundAt: (y: number) => Ground;
}

interface Options {
  font: string;
  reduced: boolean;
  /** The four things the group's account holds, for the notes on it. */
  notes: readonly string[];
}

interface Person {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  gi: number;
  // 0 member, 1 moderator, 2 owner. Only the book club's show.
  role: number;
  k: number;
  size: number;
  // When it leaves the box, 0 to 1, and where in the box it waits.
  delay: number;
  bx: number;
  by: number;
  out: boolean;
  a: number;
}

interface Group {
  short: string;
  n: number;
  // Its radius, and what that is before a wide screen scales it up.
  R: number;
  base: number;
  hue: number;
  spin: number;
  seed: number;
  x: number;
  y: number;
  s: number;
  a: number;
  // Its place in the sky.
  sx: number;
  sy: number;
}

interface Sat {
  name: string;
  kind: (typeof APPS)[number]["glyph"];
  th: number;
  tilt: number;
  x: number;
  y: number;
  arr: number;
}

const TAU = Math.PI * 2;
const GOLDEN = 2.399963229728653;

// Breakout's ink, paper and signal, and three more for the groups once
// they're out under the sky. The book club, the group the story follows, is
// the signal orange of every full stop on the page.
const INK = 0;
const PAPER = 1;
const SIGNAL = 2;
const COLORS = ["#121211", "#f1eee6", "#f4511e", "#ffc83d", "#93e6bb", "#ffa3c9"];
const HUES = [SIGNAL, 3, PAPER, 4, 5, 3, PAPER];

// Which of Orbit's groups come along, the book club first, and which of its
// members hold a role.
const WIDE = [0, 1, 3, 2, 4, 5, 6];
const NARROW = [0, 1, 3, 2, 6];
const OWNER = 4;
const MODS = [11, 19, 27];

// How far out of the box the group is when the people start to leave, and
// how long, in seconds, the last of them takes to follow the first.
const RELEASE = 0.4;
const SPREAD = 1.3;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const approach = (v: number, target: number, rate: number, dt: number) =>
  v + (target - v) * (1 - Math.exp(-rate * dt));

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Crowd {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private opts: Options;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private small = false;
  // On screens wider than a laptop's the people are drawn bigger, up to 1.4.
  private big = 1;
  private built = "";
  private people: Person[] = [];
  private groups: Group[] = [];
  private members: number[][] = [];
  private sats: Sat[] = [];
  private P: Places | null = null;
  private placed = false;
  // How big the groups are drawn in the sky, to make use of its room, and
  // whether there's the room for all their names or only the book club's.
  private skyScale = 1;
  private named = true;
  private t = 0;
  // Seconds since the people started to leave the box.
  private since = 0;
  private scene = -1;
  // How much of each scene's own drawing shows: the names in the sky, the
  // notes on the account, the line down to the band, the apps going round.
  // And the accounts, which wait for their people to reach them.
  private v = { sky: 0, hold: 0, ride: 0, orbit: 0, cores: 0 };
  private buckets: number[][] = Array.from({ length: COLORS.length * 11 }, () => []);
  private tmp = { x: 0, y: 0 };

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
    for (const g of this.groups) g.R = g.base * this.big;
  }

  place(places: Places) {
    this.P = places;
    this.layout();
  }

  // ------------------------------------------------------------------ build

  private build(tier: string) {
    this.built = tier;
    const r = rng(23);
    const picks = this.small ? NARROW : WIDE;
    const scale = this.small ? 0.62 : 1;
    const sp = this.small ? 7.2 : 9;
    this.groups = picks.map((pick, i) => {
      const d = GROUPS[pick];
      const n = Math.max(9, Math.round(d.dots * scale));
      return {
        short: d.short,
        n,
        R: 0,
        base: sp * Math.sqrt(n / Math.PI) * 1.16,
        hue: HUES[i % HUES.length],
        spin: r() * TAU,
        seed: r() * TAU,
        x: 0,
        y: 0,
        s: 1,
        a: 0,
        sx: 0,
        sy: 0,
      };
    });
    this.people = [];
    this.members = this.groups.map(() => []);
    this.groups.forEach((g, gIndex) => {
      for (let i = 0; i < g.n; i++) {
        const role = gIndex === 0 ? (i === OWNER ? 2 : MODS.includes(i) ? 1 : 0) : 0;
        this.members[gIndex].push(this.people.length);
        this.people.push({
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          g: gIndex,
          gi: i,
          role,
          k: 0.75 + r() * 0.55,
          size: 0.85 + r() * 0.35,
          delay: r(),
          bx: r(),
          by: r(),
          out: false,
          a: 0,
        });
      }
    });
    this.sats = APPS.filter((a) => !a.late).map((a, i) => ({
      name: a.name,
      kind: a.glyph,
      th: 0.5 + (i * TAU) / 5,
      tilt: -0.42 + i * 0.2,
      x: 0,
      y: 0,
      arr: 0,
    }));
    // The page says where things are after every resize (place), and the
    // people are put in their places then.
    this.placed = false;
  }

  // ----------------------------------------------------------------- layout

  // The groups' places in the sky: across it in one row, every other one
  // set lower where there's the height, the book club in the middle. Then
  // they're pushed apart until none overlap, each with room for its name.
  private layout() {
    const P = this.P;
    if (!P || !this.groups.length) return;
    const sky = P.sky;
    const n = this.groups.length;
    // The book club takes the middle slot, the rest go out from it in turn.
    const order: number[] = [];
    for (let i = 0; i < n; i++) {
      const mid = (n - 1) / 2;
      order.push(Math.round(mid + (i % 2 ? 1 : -1) * Math.ceil(i / 2)));
    }
    const label = this.small ? 15 : 20;
    const tall = sky.h > (this.small ? 190 : 210);
    // As big as the sky has the height for: two rows of the book club, set
    // into each other, or one.
    const R0 = this.groups[0].R;
    const k = this.small ? 1.7 : 1.5;
    this.skyScale = tall
      ? clamp((sky.h - label - 8) / (R0 * 3.1), 0.8, k)
      : clamp((sky.h - label - 6) / (R0 * 2), 0.55, 1.15);
    const sc = this.skyScale;
    this.named = tall || !this.small;
    const rad = this.groups.map((g) =>
      Math.max(g.R * sc + (this.small ? 5 : 10), g.short.length * (this.small ? 3 : 3.5)),
    );
    const pos = this.groups.map((g, i) => {
      const slot = order[i];
      const low = tall && slot % 2 === 1;
      const top = sky.y + g.R * sc;
      const bottom = sky.y + sky.h - g.R * sc - label;
      return {
        x: sky.x + ((slot + 0.5) / n) * sky.w,
        y: tall ? lerp(top, bottom, low ? 0.88 : 0.1) : (top + bottom) / 2,
      };
    });
    for (let it = 0; it < 120; it++) {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const dx = pos[j].x - pos[i].x;
          const dy = pos[j].y - pos[i].y;
          const d = Math.hypot(dx, dy) || 0.01;
          const min = rad[i] + rad[j] + (this.small ? 3 : 10);
          if (d < min) {
            const push = (min - d) / 2;
            pos[i].x -= (dx / d) * push;
            pos[i].y -= (dy / d) * push;
            pos[j].x += (dx / d) * push;
            pos[j].y += (dy / d) * push;
          }
        }
        const r = this.groups[i].R * sc;
        pos[i].x = clamp(pos[i].x, sky.x + rad[i], sky.x + sky.w - rad[i]);
        pos[i].y = clamp(pos[i].y, sky.y + r, Math.max(sky.y + r, sky.y + sky.h - r - label));
      }
    }
    this.groups.forEach((g, i) => {
      g.sx = pos[i].x;
      g.sy = pos[i].y;
    });
    if (!this.placed) {
      this.placed = true;
      this.settle();
    }
  }

  // Put everyone where they belong at once: on the first layout, and with
  // reduced motion on every frame.
  private settle() {
    const tmp = this.tmp;
    for (const p of this.people) {
      this.target(p, tmp);
      p.x = tmp.x;
      p.y = tmp.y;
      p.vx = 0;
      p.vy = 0;
    }
  }

  // The book club up close: how big it's drawn to fit a place, and how far
  // it's scaled to get there.
  private fit(room: Rect, pad: number, most: number) {
    const R = this.groups[0].R;
    const s = clamp((Math.min(room.w, room.h) / 2 - pad) / R, 0.5, most);
    return { s, R: R * s };
  }

  // How far out the apps go round the book club: each orbit a little wider
  // than the last, the nearest clear of the group's own people.
  private orbitOf(i: number, reach: number) {
    const ra = reach * (1.3 + i * 0.3);
    return { ra, rb: ra * (0.64 + i * 0.045) };
  }

  private reach(R: number) {
    return R + (this.small ? 12 : 20);
  }

  // The book club with the apps going round it: as big as its room allows.
  // The widest orbit reaches 2.44 of `reach` to either side and 2.12 up and
  // down, and the apps and their names need room beyond that.
  private orbitFit(room: Rect) {
    const R = this.groups[0].R;
    const chip = this.small ? 11 : 15 * Math.min(this.big, 1.3);
    const names = this.small ? 4 : 92 * Math.min(this.big, 1.25);
    const most = Math.min((room.w / 2 - names - chip) / 2.44, (room.h / 2 - chip - 4) / 2.12);
    const s = clamp((most - this.reach(0)) / R, 0.5, this.small ? 1.6 : 1.75);
    return { s, R: R * s };
  }

  // ----------------------------------------------------------------- update

  // Where a person is headed: their slot in the box until they've left it,
  // then their place in their group's spiral.
  private target(p: Person, out: { x: number; y: number }) {
    const P = this.P;
    if (!P) return;
    if (!p.out) {
      out.x = P.box.x + (0.12 + p.bx * 0.76) * P.box.w;
      out.y = P.box.y + (0.15 + p.by * 0.7) * P.box.h;
      return;
    }
    const g = this.groups[p.g];
    const rn = Math.sqrt((p.gi + 1.7) / (g.n + 1.7));
    const base = p.gi * GOLDEN + g.spin;
    // Inner members circle faster than outer ones, like a small galaxy.
    const th = base + this.t * 0.05 * (1.35 - rn);
    const deform =
      1 + 0.12 * Math.sin(3 * base + g.seed) + 0.06 * Math.sin(5 * base + g.seed * 1.7);
    const breathe = 1 + 0.025 * Math.sin(this.t * 0.9 + p.gi);
    const rr = rn * g.R * g.s * deform * breathe;
    out.x = g.x + Math.cos(th) * rr;
    out.y = g.y + Math.sin(th) * rr;
  }

  // Where along the band the book club has got to, 0 to 1.
  private rideAt(story: number) {
    return lerp(0.1, 0.9, smooth(0, 1, story));
  }

  step(dt: number, b: Beat) {
    const P = this.P;
    if (!P || !this.W || !this.groups.length) return;
    const snap = this.opts.reduced;
    if (!snap && !b.held) this.t += dt;
    const scene = b.scene;
    const entered = scene !== this.scene;
    this.scene = scene;

    // The people leave the box once it has started to open.
    const released = scene > 1 || (scene === 1 && b.out > RELEASE);
    if (!released) this.since = 0;
    else if (!b.held) this.since += dt;

    const ease = (cur: number, to: number, rate = 3.2) => (snap ? to : approach(cur, to, rate, dt));
    const v = this.v;
    v.sky = ease(v.sky, scene === 1 && (snap || this.since > SPREAD + 1) ? 1 : 0, 3);
    v.hold = ease(v.hold, scene === 2 ? 1 : 0, 4);
    v.ride = ease(v.ride, scene === 3 ? 1 : 0, 4);
    v.orbit = ease(v.orbit, scene === 4 ? 1 : 0, 4);
    v.cores = ease(v.cores, scene > 1 || (scene === 1 && (snap || this.since > 0.9)) ? 1 : 0, 3);

    // Groups.
    this.groups.forEach((g, i) => {
      let tx = g.sx;
      let ty = g.sy;
      let s = this.skyScale;
      let a = scene === 1 ? 1 : 0;
      if (i === 0 && scene >= 2) {
        a = scene < 5 ? 1 : 0;
        if (scene === 2) {
          const f = this.fit(P.hold, this.small ? 10 : 18, this.small ? 2.3 : 2.1);
          // The figure, the group and its notes, sits in the middle of its room.
          const notes = this.small ? 108 : 160;
          tx = P.hold.x + Math.max(f.R + 8, (P.hold.w - notes) / 2);
          ty = P.hold.y + P.hold.h / 2;
          s = f.s;
        } else if (scene === 3) {
          const f = this.fit({ ...P.ride, w: P.ride.h }, 12, this.small ? 2.1 : 2.1);
          const u = snap ? 0.5 : this.rideAt(b.story);
          const bob = snap ? 0 : Math.sin(this.t * 1.7) * 4;
          tx = lerp(P.ride.x + f.R + 6, P.ride.x + P.ride.w - f.R - 6, u);
          ty = P.ride.y + P.ride.h - f.R - 12 + bob;
          s = f.s;
        } else {
          const f = this.orbitFit(P.orbit);
          tx = P.orbit.x + P.orbit.w / 2 - (this.small ? 0 : 30);
          ty = P.orbit.y + P.orbit.h / 2;
          s = f.s;
        }
      }
      // Coming into the sky, a group is already where its people are headed.
      if (snap || (entered && scene === 1 && this.since === 0)) {
        g.x = tx;
        g.y = ty;
        g.s = s;
      } else {
        const rate = scene === 3 ? 5 : 2.8;
        g.x = approach(g.x, tx, rate, dt);
        g.y = approach(g.y, ty, rate, dt);
        g.s = approach(g.s, s, 2.8, dt);
      }
      g.a = ease(g.a, a, scene === 1 ? 6 : 5);
    });

    // Apps: they arrive one by one once the last of the numbers lands.
    const last = clamp((b.play - 0.66) / 0.3);
    const g0 = this.groups[0];
    const reach = this.reach(g0.R * g0.s);
    this.sats.forEach((sat, i) => {
      const on = scene === 4 && (snap || last > i / this.sats.length + 0.02);
      sat.arr = ease(sat.arr, on ? 1 : 0, 3);
      if (!snap && !b.held) sat.th += 0.11 * dt;
      const { ra, rb } = this.orbitOf(i, reach);
      const far = sat.arr < 0.02 && !on ? 2.6 : 1;
      const c = Math.cos(sat.th) * ra * far;
      const d = Math.sin(sat.th) * rb * far;
      const tx = g0.x + c * Math.cos(sat.tilt) - d * Math.sin(sat.tilt);
      const ty = g0.y + c * Math.sin(sat.tilt) + d * Math.cos(sat.tilt);
      sat.x = snap ? tx : approach(sat.x, tx, sat.arr > 0.6 ? 6 : 2.4, dt);
      sat.y = snap ? ty : approach(sat.y, ty, sat.arr > 0.6 ? 6 : 2.4, dt);
    });

    // People.
    const f = dt * 60;
    const damp = 0.76 ** f;
    const tmp = this.tmp;
    for (const p of this.people) {
      const should = snap ? scene >= 1 : released && this.since >= p.delay * SPREAD;
      if (should && !p.out) {
        // Out of the box: from where they waited, with a push up and away.
        this.target(p, tmp);
        p.x = tmp.x;
        p.y = tmp.y;
        const ang = -Math.PI / 2 + (p.bx - 0.5) * 2.4;
        const kick = 9 + p.by * 12;
        p.vx = Math.cos(ang) * kick;
        p.vy = Math.sin(ang) * kick;
        p.out = true;
      } else if (!should && p.out) {
        p.out = false;
      }
      this.target(p, tmp);
      const want = p.out ? this.groups[p.g].a : 0;
      p.a = snap ? want : approach(p.a, want, p.out ? 9 : 5, dt);
      if (snap) {
        p.x = tmp.x;
        p.y = tmp.y;
        continue;
      }
      if (b.held) continue;
      const k = 0.03 * p.k;
      p.vx = (p.vx + (tmp.x - p.x) * k * f) * damp;
      p.vy = (p.vy + (tmp.y - p.y) * k * f) * damp;
      p.x += p.vx * f;
      p.y += p.vy * f;
    }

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

  // How far each of the numbers has landed, as in the table beside it.
  private row(k: number, play: number) {
    const n = clamp((play - 0.04) / 0.86);
    return clamp((n - k * 0.22) / 0.3);
  }

  private draw(b: Beat) {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    const g0 = this.groups[0];
    const fg0 = this.inkAt(g0.y, b);
    if (this.v.orbit > 0.01) this.drawOrbits(fg0);
    this.drawSpokes(b);
    if (this.v.ride > 0.01) this.drawLine(b);
    this.drawPeople(b);
    this.drawCores(b);
    if (this.v.orbit > 0.01) this.drawSats(fg0);
    if (this.v.sky > 0.01) this.drawNames();
    if (this.v.hold > 0.01) this.drawNotes(b);
    c.globalAlpha = 1;
  }

  // Ink or paper for lines and words at a height, whichever shows there.
  private inkAt(y: number, b: Beat) {
    return b.groundAt(y) === "paper" ? COLORS[INK] : COLORS[PAPER];
  }

  private drawSpokes(b: Beat) {
    const c = this.ctx;
    c.lineWidth = 1;
    this.groups.forEach((g, gi) => {
      if (g.a < 0.02) return;
      const ground = b.groundAt(g.y);
      if (ground === "none") return;
      c.globalAlpha = g.a * this.v.cores * (ground === "open" ? 0.3 : 0.2);
      c.strokeStyle = ground === "open" ? COLORS[g.hue] : this.inkAt(g.y, b);
      c.beginPath();
      for (const pi of this.members[gi]) {
        const p = this.people[pi];
        if (!p.out || p.a < 0.5) continue;
        // Not while they're still on their way out to it.
        if ((p.x - g.x) ** 2 + (p.y - g.y) ** 2 > (g.R * g.s * 1.5) ** 2) continue;
        c.moveTo(g.x, g.y);
        c.lineTo(p.x, p.y);
      }
      c.stroke();
    });
  }

  private drawPeople(b: Beat) {
    const c = this.ctx;
    const buckets = this.buckets;
    for (const bucket of buckets) bucket.length = 0;
    const people = this.people;
    // The roles show with the note that names them, and with the second of
    // the numbers.
    const roles = Math.max(
      this.v.hold * this.tick(2, b.play),
      this.v.orbit * this.row(1, b.play),
      this.v.ride,
    );
    for (let i = 0; i < people.length; i++) {
      const p = people[i];
      if (p.a < 0.05) continue;
      const ground = b.groundAt(p.y);
      if (ground === "none") continue;
      let color = ground === "paper" ? INK : PAPER;
      if (ground === "open") color = this.groups[p.g].hue;
      else if (p.role > 0 && roles > 0.5) color = SIGNAL;
      buckets[color * 11 + Math.round(clamp(p.a) * 10)].push(i);
    }
    const r0 = (this.small ? 1.9 : 2.2) * (1 + (this.big - 1) * 0.7);
    // The third of the numbers counts the members: a ring runs out through
    // them from the account.
    const count = this.v.orbit * this.row(2, b.play);
    const wave = count > 0 && count < 1 ? count * 1.25 : -1;
    for (let bi = 0; bi < buckets.length; bi++) {
      const list = buckets[bi];
      if (!list.length) continue;
      c.fillStyle = COLORS[Math.floor(bi / 11)];
      c.globalAlpha = (bi % 11) / 10;
      c.beginPath();
      for (const i of list) {
        const p = people[i];
        const g = this.groups[p.g];
        let r = r0 * p.size * (1 + (g.s - 1) * 0.45);
        if (p.role === 2) r *= 1 + 1.1 * roles;
        else if (p.role === 1) r *= 1 + 0.5 * roles;
        if (wave >= 0 && p.g === 0) {
          const rn = Math.sqrt((p.gi + 1.7) / (g.n + 1.7));
          r *= 1 + 0.9 * Math.exp(-(((rn - wave) / 0.16) ** 2));
        }
        c.moveTo(p.x + r, p.y);
        c.arc(p.x, p.y, r, 0, TAU);
      }
      c.fill();
    }
  }

  // Each group's account, in the middle of it.
  private drawCores(b: Beat) {
    const c = this.ctx;
    this.groups.forEach((g, i) => {
      if (g.a < 0.02) return;
      const ground = b.groundAt(g.y);
      if (ground === "none") return;
      // The book club's is the orange full stop, except on its own orange.
      const fill = ground === "open" ? COLORS[PAPER] : i === 0 ? COLORS[SIGNAL] : COLORS[g.hue];
      const ring = ground === "open" ? COLORS[PAPER] : this.inkAt(g.y, b);
      const k = this.small ? 0.85 : 1;
      const big = 1 + (g.s - 1) * 0.5;
      c.globalAlpha = g.a * this.v.cores;
      c.strokeStyle = ring;
      c.lineWidth = 1;
      c.beginPath();
      c.arc(g.x, g.y, 9 * k * big, 0, TAU);
      c.stroke();
      c.fillStyle = fill;
      c.beginPath();
      c.arc(g.x, g.y, 4.6 * k * big, 0, TAU);
      c.fill();
    });
  }

  private drawNames() {
    const c = this.ctx;
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillStyle = COLORS[PAPER];
    this.font(this.small ? 11 : 13 * Math.min(this.big, 1.25), 520);
    for (const g of this.named ? this.groups : this.groups.slice(0, 1)) {
      c.globalAlpha = this.v.sky * g.a;
      c.fillText(g.short, g.x, g.y + g.R * g.s + (this.small ? 5 : 8));
    }
  }

  // What the group's account holds, as notes on the figure: the account in
  // the middle, a member, someone with a role, and the rules as the line
  // round the group. Each has a leader out to its name on the right, at its
  // own height, so no two cross. The people move, so the names keep to the
  // order the people are in, top to bottom.
  private drawNotes(b: Beat) {
    const c = this.ctx;
    const g = this.groups[0];
    const R = g.R * g.s;
    const names = this.opts.notes;
    // The member and the role holder furthest out to the right.
    let member = -1;
    let memberBest = Number.NEGATIVE_INFINITY;
    let role = -1;
    let roleBest = Number.NEGATIVE_INFINITY;
    for (const pi of this.members[0]) {
      const p = this.people[pi];
      const dx = p.x - g.x;
      const dy = p.y - g.y;
      if (p.role > 0) {
        const score = dx - Math.abs(dy + R * 0.45) * 0.6;
        if (score > roleBest) {
          roleBest = score;
          role = pi;
        }
      } else {
        const score = dx - Math.abs(dy - R * 0.4) * 0.6;
        if (score > memberBest) {
          memberBest = score;
          member = pi;
        }
      }
    }
    const ringR = R + (this.small ? 9 : 14);
    const rule = { x: g.x + Math.cos(1.05) * ringR, y: g.y + Math.sin(1.05) * ringR };
    // In the order of the list: account, members, roles, rules.
    const points = [g, this.people[member] ?? g, this.people[role] ?? g, rule];
    const gap = this.small ? 22 : 30;
    const order = [0, 1, 2, 3].sort((p, q) => points[p].y - points[q].y);
    const ys: number[] = [];
    order.forEach((k, n) => {
      ys[k] = n ? Math.max(points[k].y, ys[order[n - 1]] + gap) : points[k].y;
    });
    // If the last was pushed down past the line round the group, all move up.
    const over = ys[order[3]] - (g.y + ringR);
    if (over > 0) for (const k of order) ys[k] -= over;
    const lx = g.x + ringR + (this.small ? 20 : 38);
    const ink = COLORS[INK];

    // The rules: a line round the group.
    const ruleOn = this.tick(3, b.play) * this.v.hold;
    if (ruleOn > 0.01) {
      c.globalAlpha = 0.7 * ruleOn;
      c.strokeStyle = ink;
      c.lineWidth = 1;
      c.setLineDash([3, 4]);
      c.beginPath();
      c.arc(g.x, g.y, ringR, -Math.PI / 2, -Math.PI / 2 + TAU * ruleOn);
      c.stroke();
      c.setLineDash([]);
    }

    this.font(this.small ? 12.5 : 14.5 * Math.min(this.big, 1.25), 500);
    c.textAlign = "left";
    c.textBaseline = "middle";
    names.forEach((name, k) => {
      const on = this.tick(k, b.play) * this.v.hold;
      if (on < 0.02) return;
      const pt = points[k];
      const ly = ys[k];
      const ex = lx - 10;
      // Out of the account's own ring, round a person, or off the line.
      const from = k === 0 ? 10 + (g.s - 1) * 4.5 : k === 3 ? 0 : 5;
      const dx = ex - pt.x;
      const dy = ly - pt.y;
      const d = Math.hypot(dx, dy) || 1;
      c.globalAlpha = on;
      c.strokeStyle = ink;
      c.lineWidth = 1;
      c.beginPath();
      if (k === 1 || k === 2) c.arc(pt.x, pt.y, 5, 0, TAU);
      c.moveTo(pt.x + (dx / d) * from, pt.y + (dy / d) * from);
      c.lineTo(ex, ly);
      c.stroke();
      c.fillStyle = COLORS[SIGNAL];
      c.fillRect(lx - 4, ly - 4, 8, 8);
      c.fillStyle = ink;
      c.fillText(name, lx + 12, ly + 0.5);
    });
  }

  // Riding the band: a line from the account down into the app under it,
  // and the group's own color running along it both ways.
  private drawLine(b: Beat) {
    const c = this.ctx;
    const P = this.P;
    if (!P) return;
    const g = this.groups[0];
    const a = this.v.ride * g.a;
    const y0 = g.y + 10;
    const y1 = P.ride.y + P.ride.h + 2;
    if (y1 - y0 < 6) return;
    c.globalAlpha = a * 0.6;
    c.strokeStyle = this.inkAt(g.y, b);
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(g.x + 0.5, y0);
    c.lineTo(g.x + 0.5, y1);
    c.stroke();
    c.fillStyle = COLORS[SIGNAL];
    c.globalAlpha = a;
    c.beginPath();
    for (let k = 0; k < 2; k++) {
      let u = (this.t * 0.7 + k * 0.5) % 1;
      if (k === 1) u = 1 - u;
      const y = lerp(y0, y1, u);
      c.moveTo(g.x + 3, y);
      c.arc(g.x + 0.5, y, 2.6, 0, TAU);
    }
    c.fill();
  }

  private drawOrbits(fg: string) {
    const c = this.ctx;
    const g = this.groups[0];
    const reach = this.reach(g.R * g.s);
    c.lineWidth = 1;
    c.strokeStyle = fg;
    this.sats.forEach((sat, i) => {
      if (sat.arr < 0.02) return;
      const { ra, rb } = this.orbitOf(i, reach);
      c.globalAlpha = 0.3 * this.v.orbit * sat.arr;
      c.setLineDash(i % 2 ? [2, 4] : []);
      c.beginPath();
      c.ellipse(g.x, g.y, ra, rb, sat.tilt, 0, TAU);
      c.stroke();
    });
    c.setLineDash([]);
  }

  // The apps, drawn the way Orbit draws them, each linked to the account.
  private drawSats(fg: string) {
    const c = this.ctx;
    const g = this.groups[0];
    const r = this.small ? 11 : 15 * Math.min(this.big, 1.3);
    this.sats.forEach((sat, i) => {
      const a = sat.arr * this.v.orbit;
      if (a < 0.02) return;
      c.globalAlpha = 0.55 * a;
      c.strokeStyle = fg;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(g.x, g.y);
      c.lineTo(sat.x, sat.y);
      c.stroke();
      c.globalAlpha = a;
      c.fillStyle = COLORS[SIGNAL];
      c.beginPath();
      for (let k = 0; k < 2; k++) {
        let u = (this.t * 0.42 + i * 0.23 + k * 0.5) % 1;
        if (k === 1) u = 1 - u;
        const px = lerp(g.x, sat.x, u);
        const py = lerp(g.y, sat.y, u);
        c.moveTo(px + 2.4, py);
        c.arc(px, py, 2.4, 0, TAU);
      }
      c.fill();
    });
    for (const sat of this.sats) {
      const a = sat.arr * this.v.orbit;
      if (a < 0.02) continue;
      c.globalAlpha = a;
      c.fillStyle = COLORS[PAPER];
      c.beginPath();
      c.arc(sat.x, sat.y, r, 0, TAU);
      c.fill();
      glyph(c, sat.kind, sat.x, sat.y, r);
      if (this.small) continue;
      this.font(13 * Math.min(this.big, 1.25), 520);
      c.fillStyle = fg;
      c.textBaseline = "middle";
      const right = sat.x >= g.x;
      c.textAlign = right ? "left" : "right";
      c.fillText(sat.name, sat.x + (right ? r + 7 : -r - 7), sat.y + 0.5);
    }
  }
}
