// The cloud maker's clouds in the distance: up to eight more of the site's
// clouds behind the one being made, on a canvas of their own under it. The
// further off one is, the smaller it's drawn, the lower it stands toward the
// horizon and the further it's gone off into what's behind it, the way
// Liftoff draws the groups on hosts further off on moving day (HAZE in
// liftoff/clouds.ts).
//
// Each is one of eight shapes, always the same one in the same place in the
// line, so nothing has to change shape: a cloud comes on and goes, and glides
// to a new place and size when they're moved around. Where each one stands,
// and how far off, comes from one seed, spread so that any number of them is
// spread out. They drift across, the nearer ones faster, and come back on at
// the other side. That and their breathing stop with the cloud's own
// movement (Pause), and with reduced motion they stand still.
//
// They can be kept clear of the cloud being made. Then they stand only in the
// sky over it and under it, no nearer than the room asked for, so they can
// still drift the whole way across and never pass behind it.
//
// Their shapes don't change, so each is drawn as an outline with the sheets
// in front clipped to it, as Liftoff draws its clouds, not as the discs the
// cloud being made is drawn with (engine.ts).

import {
  arcsOf,
  type Lobe,
  lobesFor,
  type Sheet,
  sheetsFor,
} from "@/components/directions/liftoff/clouds";
import { hexOf, type Rgb, rgbOf } from "./color";
import { boxOf, frameOf, HOVER, placeOf, ringOf, Val, type View, WHOLE } from "./engine";
import { PAPER } from "./palette";

/** The most clouds there can be in the distance. */
export const FAR_MOST = 8;

export interface Far {
  /** How many there are, 0 to FAR_MOST. */
  count: number;
  /** Which arrangement: where each stands and which are nearer. */
  seed: number;
  /** How far off they are, 0 to 1: smaller, lower and paler the further. */
  off: number;
  /** How far they've gone off into what's behind them, 0 to 1. */
  haze: number;
  /** Whether each has its account's dot, as the cloud being made does. */
  dot: boolean;
  /** The least room kept between them and the cloud being made, as a share
   *  of the stage's height, or null if they may stand behind it. */
  clear: number | null;
}

/** The cloud being made, to keep clear of: its shape's width and half its
 *  height (boxOf in engine.ts), and how big it's drawn, 0 to 1. */
export interface Kept {
  width: number;
  hh: number;
  size: number;
}

/** One of them standing still, for a saved picture, in px on the stage. */
export interface FarStill {
  lobes: Lobe[];
  /** The two sheets in front of the back one. */
  sheets: Sheet[];
  /** The middle of its base. */
  x: number;
  y: number;
  /** How many px one unit of its shape is. */
  unit: number;
  /** Its three sheets' colors, back to front, as hazed as they are. */
  colors: string[];
  dot: boolean;
}

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const approach = (v: number, target: number, rate: number, dt: number) =>
  v + (target - v) * (1 - Math.exp(-rate * dt));
// A number from 0 to 1 that looks like chance and is always the same for `n`.
const chance = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// The eight shapes, by how many plumes and which seed (lobesFor), worked out
// the first time they're wanted.
const SHAPES = [
  [4, 57],
  [3, 74],
  [5, 91],
  [4, 108],
  [3, 125],
  [5, 142],
  [4, 159],
  [3, 193],
] as const;
let shapes: { lobes: Lobe[]; sheets: Sheet[]; width: number; mid: number; hh: number }[] | null =
  null;
function shapesOf() {
  shapes ??= SHAPES.map(([plumes, seed]) => {
    const lobes = lobesFor(0, seed, plumes);
    const { width, mid, hh } = boxOf(lobes);
    return { lobes, sheets: sheetsFor(lobes), width, mid, hh };
  });
  return shapes;
}

// How far off a cloud is, 0 to 1, from how far off they all are and its own
// turn among them, and what follows from that: how much of the stage's width
// it takes, how much of their haze it has, and how much of the stage's width
// it drifts in a second.
const NEAREST = 0.25;
const SPREAD = 0.45;
const WIDE = [0.34, 0.08] as const;
const HAZED = [0.6, 1.05] as const;
const DRIFT = [0.011, 0.0035] as const;
// How far down the stage a cloud's middle is: anywhere in the sky, from just
// under the top to just over where the strip of field would be, and the
// further off it is the nearer the bottom of that, by this much of the way.
const DOWN = [0.13, 0.76] as const;
const SINK = 0.4;
// Kept clear of the cloud, they have the sky over it and under it to stand
// in: from just under the top of the stage to just over where the strip of
// field would be, as shares of the stage's height.
const SKY = [0.03, 0.86] as const;
// The most haze there is, how far toward paper white a color goes before it
// goes off into the ground, as a share of its haze, and how far past being
// just out of sight at one side a cloud drifts before it comes back on at
// the other, as a share of the stage's width.
const HAZE_MOST = 0.94;
const PALE = 0.5;
const PAST = 0.03;
// The life in one, as in engine.ts, and the springs it moves on.
const BREATH = 0.03;
const SLOW = 2.4;
const MOVE = { w: 6.5, z: 0.8 };
const COME = { w: 9, z: 0.62 };
const DYE = 9;

// A sheet's color as far off as it is: gone off into the ground by its haze.
// Straight there, a strong color goes through mud on the way to one across
// the wheel from it, mustard on the sky most of all, so it's taken part of
// the way to paper white first, as a color fades on the site's own clouds.
function hazed(color: string, ground: string, haze: number): Rgb {
  const paper = rgbOf(PAPER);
  const to = rgbOf(ground);
  return rgbOf(color).map((v, i) => {
    const pale = v + (paper[i] - v) * PALE * haze;
    return pale + (to[i] - pale) * haze;
  }) as Rgb;
}

interface Slot {
  // Whether it's there, 0 to 1, where it stands across the stage and down
  // it, as shares, and how much of the stage's width it takes.
  on: Val;
  x: Val;
  y: Val;
  wide: Val;
  // How far it has drifted, as a share of the stage's width, and how fast.
  drift: number;
  speed: number;
  // How far off it is, for which is drawn behind which.
  far: number;
  rgb: [Rgb, Rgb, Rgb];
  to: [Rgb, Rgb, Rgb];
}

export class Distance {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private slots: Slot[] = Array.from({ length: FAR_MOST }, () => ({
    on: new Val(0),
    x: new Val(0.5),
    y: new Val(0.5),
    wide: new Val(0.2),
    drift: 0,
    speed: 0,
    far: 0,
    rgb: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    to: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
  }));
  private placed = false;
  // What they were last asked to be, to work out again if the stage changes.
  private asked: {
    far: Far;
    tints: readonly (readonly string[])[];
    ground: string;
    kept: Kept;
  } | null = null;
  private view: View = WHOLE;
  private dot = true;
  private dotOn = new Val(1);
  private t = 0;
  private life = 1;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    this.ctx = ctx;
    this.canvas = canvas;
  }

  resize(w: number, h: number) {
    if (w < 1 || h < 1) return;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    // Where the cloud stands goes by the stage's shape, and so does the room
    // round it.
    if (this.asked) this.aim();
  }

  /**
   * What the clouds in the distance should be. `tints` are each one's three
   * sheets' colors, back to front, before any haze, `ground` is what they go
   * off into, and `kept` is the cloud being made, for keeping clear of. They
   * go there as step() is called, or at once the first time and whenever
   * `snap` says.
   */
  set(far: Far, tints: readonly (readonly string[])[], ground: string, kept: Kept, snap = false) {
    this.asked = { far, tints, ground, kept };
    this.aim();
    if (!this.placed || snap) this.settle();
    this.placed = true;
  }

  // The sky there is to stand in clear of the cloud being made, over it and
  // under it: each from its top to its bottom, as shares of the stage's
  // height. `room` is the least room kept between the two.
  private skies(kept: Kept, room: number) {
    const w = this.W || 1;
    const h = this.H || 1;
    const { unit, middle } = placeOf(kept.width, kept.hh, clamp(kept.size), w, h);
    // As tall as it is at the top and the bottom of its hover.
    const reach = (kept.hh * unit * (1 + HOVER)) / h;
    return {
      over: [SKY[0], middle / h - reach - room] as const,
      under: [middle / h + reach + room, SKY[1]] as const,
    };
  }

  // Where each one should be, from what was asked.
  private aim() {
    if (!this.asked) return;
    const { far, tints, ground, kept } = this.asked;
    const count = clamp(Math.round(far.count), 0, FAR_MOST);
    const off = lerp(NEAREST, 1, clamp(far.off));
    this.slots.forEach((slot, i) => {
      // One that's going keeps its place and its colors as it goes.
      if (i >= count) {
        slot.on.to = 0;
        return;
      }
      // Three lines of numbers that never bunch up, for where each stands
      // across, its turn among them and where it stands down the sky, all
      // started by the seed.
      const across = (chance(far.seed) + i * 0.618034) % 1;
      const turn = (chance(far.seed + 1) + i * 0.754878) % 1;
      const down = (chance(far.seed + 2) + i * 0.56984) % 1;
      const d = off * lerp(SPREAD, 1, turn);
      const tint = tints[i % Math.max(1, tints.length)] ?? [];
      const haze = clamp(far.haze * lerp(HAZED[0], HAZED[1], d), 0, HAZE_MOST);
      const fresh = slot.on.x < 0.02;
      slot.on.to = 1;
      slot.far = d;
      slot.speed = lerp(DRIFT[0], DRIFT[1], d);
      slot.x.to = across;
      slot.wide.to = lerp(WIDE[0], WIDE[1], d);
      // How far down the sky it is, 0 to 1: its own place, and lower the
      // further off it is.
      const low = lerp(down, d, SINK);
      slot.y.to = lerp(DOWN[0], DOWN[1], low);
      if (far.clear !== null) {
        const shape = shapesOf()[i];
        // How tall it is at a width, as a share of the stage's height.
        const tall = (wide: number) =>
          (shape.hh * 2 * wide * (this.W || 1)) / (shape.width * (this.H || 1));
        const { over, under } = this.skies(kept, Math.max(0, far.clear));
        const most = Math.max(over[1] - over[0], under[1] - under[0]);
        // Too tall for either sky, it's made as small as fits in the taller,
        // so the room round the cloud holds.
        if (most > 0 && tall(slot.wide.to) > most) slot.wide.to *= most / tall(slot.wide.to);
        const height = tall(slot.wide.to);
        // How far its middle can go in each, or nowhere if it doesn't fit.
        const fits = (sky: readonly [number, number]) => sky[1] - sky[0] - height;
        const above = fits(over) >= -1e-6 ? Math.max(0, fits(over)) : -1;
        const below = fits(under) >= -1e-6 ? Math.max(0, fits(under)) : -1;
        if (above < 0 && below < 0) {
          // No sky at all either way: the top of the stage.
          slot.y.to = SKY[0] + height / 2;
        } else {
          // The same place down the sky, in what there is over the cloud and
          // under it taken as one stretch.
          const along = low * (Math.max(0, above) + Math.max(0, below));
          const up = above >= 0 && (below < 0 || along < above);
          slot.y.to = up
            ? over[0] + height / 2 + Math.min(along, above)
            : under[0] + height / 2 + (along - Math.max(0, above));
        }
      }
      slot.to = [0, 1, 2].map((n) => hazed(tint[n] ?? ground, ground, haze)) as Slot["to"];
      // One that wasn't there comes on where it belongs, in its own colors.
      if (fresh) {
        slot.x.jump();
        slot.y.jump();
        slot.wide.jump();
        slot.rgb = slot.to.map((c) => [...c]) as Slot["rgb"];
        slot.drift = 0;
      }
    });
    this.dot = far.dot;
    this.dotOn.to = far.dot ? 1 : 0;
  }

  private settle() {
    for (const s of this.slots) {
      s.on.jump();
      s.x.jump();
      s.y.jump();
      s.wide.jump();
      s.rgb = s.to.map((c) => [...c]) as Slot["rgb"];
    }
    this.dotOn.jump();
  }

  /** Whether there's nothing left to draw while it's paused. */
  get quiet() {
    const near = (v: Val) => Math.abs(v.to - v.x) < 1e-4 && Math.abs(v.v) < 1e-3;
    return (
      this.life < 0.01 &&
      near(this.dotOn) &&
      this.slots.every(
        (s) =>
          near(s.on) &&
          (s.on.to === 0 ||
            (near(s.x) &&
              near(s.y) &&
              near(s.wide) &&
              s.rgb.every((c, n) => c.every((v, i) => Math.abs(v - s.to[n][i]) < 0.5)))),
      )
    );
  }

  /** Whether any of them is there, or on its way out. */
  get any() {
    return this.slots.some((s) => s.on.to === 1 || s.on.x > 0.02);
  }

  /** Moves them on by `dt` seconds and draws them, as Engine.step does. */
  step(dt: number, still: boolean, alive = true) {
    if (!this.placed || !this.W) return;
    if (still) {
      this.settle();
    } else {
      this.life = approach(this.life, alive ? 1 : 0, SLOW, dt);
      this.t += dt * this.life;
      let left = Math.min(dt, 0.1);
      while (left > 1e-6) {
        const h = Math.min(left, 1 / 120);
        left -= h;
        for (const s of this.slots) {
          s.on.pull(COME.w, COME.z, h);
          s.x.pull(MOVE.w, MOVE.z, h);
          s.y.pull(MOVE.w, MOVE.z, h);
          s.wide.pull(MOVE.w, MOVE.z, h);
        }
        this.dotOn.pull(COME.w, COME.z, h);
      }
      for (const s of this.slots) {
        s.drift += s.speed * dt * this.life;
        s.rgb = s.rgb.map((c, n) =>
          c.map((v, i) => approach(v, s.to[n][i], DYE, dt)),
        ) as Slot["rgb"];
      }
    }
    this.draw(still ? 0 : 1);
  }

  /** How the picture is framed (Engine.setView). */
  setView(view: View) {
    this.view = view;
  }

  // Where one stands now, in px of the picture: the middle of its base, and
  // how many px one unit of its shape is. The sky goes on for ever either way:
  // each cloud comes round again every stage's width and a little more, far
  // enough that one is hardly out of sight at one side before it comes on at
  // the other. Of all its places, this is the one nearest the middle of the
  // frame, so there's sky with clouds in it wherever the frame is moved.
  private at(i: number) {
    const s = this.slots[i];
    const shape = shapesOf()[i];
    const wide = Math.max(0.01, s.wide.x);
    const round = 1 + wide + 2 * PAST;
    const { z } = frameOf(this.view, 1, 1);
    const middle = 0.5 - this.view.x / z;
    const first = s.x.x + s.drift;
    const across = first + round * Math.round((middle - first) / round);
    const unit = (wide * this.W) / shape.width;
    return { x: across * this.W, y: s.y.x * this.H + shape.hh * unit, unit };
  }

  // The furthest first, so the nearer ones stand in front.
  private order() {
    return this.slots
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => s.on.x > 0.02)
      .sort((a, b) => b.s.far - a.s.far);
  }

  private draw(live: number) {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    // Everything after this is drawn where the frame has the picture.
    const { z, dx, dy } = frameOf(this.view, this.W, this.H);
    c.setTransform(this.dpr * z, 0, 0, this.dpr * z, this.dpr * dx, this.dpr * dy);
    for (const { s, i } of this.order()) {
      const shape = shapesOf()[i];
      const on = clamp(s.on.x);
      // It comes on a little small and grows into its size.
      const { x, y, unit: full } = this.at(i);
      const unit = full * lerp(0.72, 1, s.on.x);
      const width = shape.width * unit;
      const arcs = arcsOf(
        shape.lobes.map((l, j) => {
          const r = l.r * (1 + BREATH * live * Math.sin(this.t * 0.55 + j * 1.9 + i * 2.3));
          return { x: (l.x - shape.mid) * unit, y: -r * l.lift * unit, r: r * unit };
        }),
      );
      // An outline shrunk by `k` toward the base and moved `dx` across.
      const trace = (k: number, dx: number) => {
        c.beginPath();
        c.moveTo(arcs[0].x * k + dx, 0);
        for (const q of arcs) c.arc(q.x * k + dx, q.y * k, q.r * k, q.a0, q.a1);
        c.closePath();
      };
      c.save();
      c.translate(x, y);
      c.globalAlpha = on;
      trace(1, 0);
      c.fillStyle = hexOf(s.rgb[0]);
      c.fill();
      c.clip();
      shape.sheets.forEach((sheet, n) => {
        trace(sheet.k, sheet.dx * width);
        c.fillStyle = hexOf(s.rgb[n + 1]);
        c.fill();
      });
      c.restore();
      // Its account, a hole as the cloud's own is.
      const front = shape.sheets[shape.sheets.length - 1];
      const ring = ringOf(width, shape.hh * 2 * unit * front.k) * clamp(this.dotOn.x, 0, 1.3) * on;
      if (ring > 0.6) {
        c.save();
        c.translate(x, y);
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        c.strokeStyle = "#000";
        c.lineWidth = Math.max(0.75, ring * 0.11);
        c.beginPath();
        c.arc(front.dx * width, -front.k * shape.hh * unit, ring, 0, TAU);
        c.stroke();
        c.beginPath();
        c.arc(front.dx * width, -front.k * shape.hh * unit, ring * 0.51, 0, TAU);
        c.fill();
        c.restore();
      }
    }
  }

  /** Them as they stand now, the furthest first, and the stage's width they're measured on. */
  stills(): { width: number; clouds: FarStill[] } {
    const clouds = this.order()
      .filter(({ s }) => s.on.to === 1)
      .map(({ s, i }) => {
        const shape = shapesOf()[i];
        return {
          lobes: shape.lobes,
          sheets: shape.sheets,
          ...this.at(i),
          colors: s.to.map(hexOf),
          dot: this.dot,
        };
      });
    return { width: this.W, clouds };
  }
}
