// The cloud maker's cloud: one of the site's clouds, drawn on a canvas, that
// moves from whatever it was to whatever it's asked to be.
//
// Its shape and where its sheets stand are Liftoff's own (lobesFor and
// sheetsFor in liftoff/clouds.ts), so the cloud of five plumes and three
// sheets it starts as is the book club's. What's different is how it's held
// and drawn, so it can change shape without a jump:
//
//  - A cloud always has eight plumes here, and one of fewer has some of them
//    standing in the same place. Going from four to five, one of two that
//    stood together moves off to be the fifth, so a plume buds from its
//    neighbor. Every plume is on a spring to where it should be.
//  - It always has six sheets, and the ones a cloud doesn't have are shrunk
//    to nothing on its base. A new sheet comes up from the base in front.
//  - Each sheet is drawn as its plumes' discs and the ground under them, one
//    over another, not as one outline. An outline needs each plume to cross
//    the next in the right place, which doesn't hold part of the way between
//    two shapes. Discs can't go wrong.
//
// It has the life Liftoff's clouds have: the plumes breathe, the sheets in
// front sway and lean toward a mouse, and the whole cloud hovers. That goes on
// for as long as it's on screen, so the page has a way to stop it (Pause):
// its own movement slows to a stop where it is, and it still goes to a new
// shape when it's given one. With reduced motion it's drawn straight where it
// should be and holds still.
//
// No libraries. The page runs the clock and calls step().

import { type Lobe, lobesFor, type Sheet, sheetsFor } from "@/components/directions/liftoff/clouds";
import { hexOf, type Rgb, rgbOf } from "./color";

export const PLUMES = { min: 2, max: 8 } as const;
export const LAYERS = { min: 1, max: 6 } as const;

export interface Look {
  /** Which shape, of all the ones with this many plumes. */
  seed: number;
  plumes: number;
  layers: number;
  /** How big it's drawn, 0 to 1. */
  size: number;
  /** Each sheet's color, back to front. */
  colors: readonly string[];
  /** Whether its account's dot is on it. */
  dot: boolean;
}

/**
 * How the picture is framed: how far it's zoomed in, 1 for all of it, and how
 * far it's moved across the frame and down it, as shares of the frame. The
 * picture grows from its own middle, wherever that has been moved to, so
 * zooming in on a cloud keeps it where it was put.
 */
export interface View {
  zoom: number;
  x: number;
  y: number;
}

/** All of the picture, in the middle of the frame. */
export const WHOLE: View = { zoom: 1, x: 0, y: 0 };
/** How far in the picture can be zoomed, and how far moved, either way. */
export const ZOOM_MOST = 4;
export const MOVED_MOST = 0.6;

/**
 * Where a view puts the picture in a frame `w` by `h`: how many times bigger
 * it's drawn, and where its top left corner goes. A point of the picture at
 * (x, y) is drawn at (dx + x * z, dy + y * z).
 */
export function frameOf(view: View, w: number, h: number) {
  const z = Math.min(ZOOM_MOST, Math.max(1, view.zoom));
  return { z, dx: w * (0.5 + view.x) - (z * w) / 2, dy: h * (0.5 + view.y) - (z * h) / 2 };
}

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const approach = (v: number, target: number, rate: number, dt: number) =>
  v + (target - v) * (1 - Math.exp(-rate * dt));

// The sheets in front of the back one: how big the first and the last are
// beside it and how far across they stand, as shares of the cloud's width.
// Two of them are the site's own (SHEETS in liftoff/clouds.ts). More are
// spread between those, and take turns standing left and right, so a sheet
// keeps its side whatever comes up in front of it.
const NEAR = { k: 0.78, dx: 0.09 };
const FAR = { k: 0.52, dx: 0.15 };
// The one sheet in front, on a cloud of two.
const ALONE = { k: 0.6, dx: -0.1 };

function fronts(layers: number): Sheet[] {
  const n = layers - 1;
  if (n < 1) return [];
  if (n === 1) return [ALONE];
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    return { k: lerp(NEAR.k, FAR.k, u), dx: (i % 2 ? 1 : -1) * lerp(NEAR.dx, FAR.dx, u) };
  });
}

/**
 * A cloud standing still: its plumes, left to right, and all six of its
 * sheets, back to front. The back one is the whole cloud. A sheet it doesn't
 * have is nothing (`k` 0), waiting on its own side.
 */
export interface Shape {
  lobes: Lobe[];
  sheets: Sheet[];
}

export function shapeOf(look: Pick<Look, "seed" | "plumes" | "layers">): Shape {
  const plumes = clamp(Math.round(look.plumes), PLUMES.min, PLUMES.max);
  const layers = clamp(Math.round(look.layers), LAYERS.min, LAYERS.max);
  const lobes = lobesFor(0, look.seed, plumes);
  const fitted = sheetsFor(lobes, fronts(layers));
  const sheets: Sheet[] = [{ k: 1, dx: 0 }];
  for (let i = 1; i < LAYERS.max; i++) {
    sheets.push(fitted[i - 1] ?? { k: 0, dx: (i % 2 ? -1 : 1) * lerp(NEAR.dx, FAR.dx, 0.5) });
  }
  return { lobes, sheets };
}

/** The box round a shape: its sides, its top (its base is at 0) and its width. */
export function boxOf(lobes: readonly Lobe[]) {
  let x0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let top = 0;
  for (const l of lobes) {
    x0 = Math.min(x0, l.x - l.r);
    x1 = Math.max(x1, l.x + l.r);
    top = Math.min(top, -l.r * l.lift - l.r);
  }
  return { x0, x1, top, width: x1 - x0, mid: (x0 + x1) / 2, hh: -top / 2 };
}

/**
 * Where a cloud goes on a stage, or in a picture of one, `w` by `h`: how many
 * px one unit of its shape is at this `size` (0 to 1), and how far down its
 * middle is. `width` and `hh` are its shape's width and half its height.
 */
export function placeOf(width: number, hh: number, size: number, w: number, h: number) {
  const wide = (size * ROOM * w * Math.sqrt(width / WIDEST)) / width;
  return { unit: Math.min(wide, (TALL * h) / (hh * 2)), middle: h * MIDDLE };
}

/**
 * How big the ring round the account is on a cloud this wide, with its front
 * sheet this tall: a set share of the width, and no bigger than the sheet has
 * room for (`ring` in liftoff/clouds.ts).
 */
export function ringOf(width: number, sheetHeight: number, least = 0) {
  return Math.min(Math.max(least, RING * width), sheetHeight * 0.3);
}

// How much of a cloud's lean a sheet this big takes. The site's front sheet
// takes all of it and its middle one 0.45 (LEAN in liftoff/clouds.ts); here it
// goes by the sheet's size, which says the same and holds while a sheet grows.
const leanOf = (k: number) => clamp((1 - k) / (1 - FAR.k));

/** A value on a spring. */
export class Val {
  x: number;
  v = 0;
  to: number;
  constructor(x: number) {
    this.x = x;
    this.to = x;
  }
  jump() {
    this.x = this.to;
    this.v = 0;
  }
  // `w` is how quick it is, in radians a second, and `z` how soon it settles:
  // under 1 it goes a little past and comes back.
  pull(w: number, z: number, h: number) {
    this.v += (w * w * (this.to - this.x) - 2 * z * w * this.v) * h;
    this.x += this.v * h;
  }
}

// The springs. Plumes further along the cloud are a little slower, so a new
// shape runs across it. A sheet goes further past its mark than a plume does,
// so a new one comes up with a bounce.
const PLUME = { w: 9.5, z: 0.72, lag: 0.035 };
const SHEET = { w: 11, z: 0.58 };
const SIZE = { w: 9, z: 0.7 };
// How quickly a sheet takes a new color, a second.
const DYE = 9;

// On the stage: how much of its width the widest cloud takes at full size,
// how much of its height any cloud may, how high up its middle is, and how
// big a cloud is as it first comes on, beside what it settles at.
const ROOM = 0.86;
const TALL = 0.7;
const MIDDLE = 0.47;
const ARRIVE = 0.62;
// The widest cloud there is, of eight plumes, in the shape's own units. A
// cloud of fewer plumes is narrower by the root of how much less wide its
// shape is: more plumes make a bigger cloud, and it always fits.
const WIDEST = 3.1;
// The ring round the account, as a share of the cloud's width, and the least
// it is on the stage, in px.
const RING = 0.034;
const RING_LEAST = 6;

// The life in it, as in liftoff/clouds.ts: how far the plumes breathe and the
// sheets in front do, how far the cloud hovers, as a share of its height, and
// how fast, and how far the sheets sway and lean, as shares of its width.
const BREATH = 0.03;
const SHEET_BREATH = 0.012;
export const HOVER = 0.045;
const HOVER_RATE = 0.8;
const SWAY = 0.014;
const TOWARD = 0.07;
const LEAN_MOST = 0.075;
// How quickly its own movement slows to a stop when it's paused, and picks
// up again, a second.
const SLOW = 2.4;

interface Disc {
  x: number;
  y: number;
  r: number;
}

// What's drawn: each sheet's discs and its color, back to front, with the
// base they stand on, and the account's dot and the ring round it.
interface Frame {
  base: number;
  sheets: { discs: Disc[]; k: number; color: string }[];
  dot: { x: number; y: number; r: number };
}

export class Engine {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private lobes = Array.from({ length: PLUMES.max }, () => ({
    x: new Val(0),
    r: new Val(0.3),
    lift: new Val(1),
  }));
  private sheets = Array.from({ length: LAYERS.max }, () => ({
    k: new Val(0),
    dx: new Val(0),
    rgb: [0, 0, 0] as Rgb,
    to: [0, 0, 0] as Rgb,
  }));
  private size = new Val(0.7);
  private dot = { on: new Val(1), k: new Val(FAR.k), dx: new Val(FAR.dx) };
  // The shape it's going to, and what it was asked for by, so a change of
  // color alone doesn't work the shape out again.
  private shape: Shape | null = null;
  private key = "";
  private placed = false;
  private view: View = WHOLE;
  private t = 0;
  // How much of its own life it has: 1 moving, 0 paused.
  private life = 1;
  // Where a mouse is over the stage, across it from the middle, -0.5 to 0.5,
  // and how far the sheets have leaned toward it.
  private pointer = 0;
  private toward = 0;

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
  }

  point(x: number) {
    this.pointer = clamp(x, -0.5, 0.5);
  }

  /** How the picture is framed. It's drawn that way from the next step on. */
  setView(view: View) {
    this.view = view;
  }

  /** What the cloud should be. It goes there as step() is called, or at once
   *  the first time and whenever `snap` says. */
  set(look: Look, snap = false) {
    const key = `${look.seed}/${look.plumes}/${look.layers}`;
    const shape = key === this.key && this.shape ? this.shape : shapeOf(look);
    this.key = key;
    this.shape = shape;
    const n = shape.lobes.length;
    this.lobes.forEach((slot, j) => {
      // The eight are shared out along the cloud's plumes, in order.
      const lobe = shape.lobes[Math.round((j * (n - 1)) / (PLUMES.max - 1))];
      slot.x.to = lobe.x;
      slot.r.to = lobe.r;
      slot.lift.to = lobe.lift;
    });
    const layers = clamp(Math.round(look.layers), LAYERS.min, LAYERS.max);
    this.sheets.forEach((sheet, i) => {
      sheet.k.to = shape.sheets[i].k;
      sheet.dx.to = shape.sheets[i].dx;
      // A sheet the cloud doesn't have waits in the front one's color.
      const color = look.colors[Math.min(i, layers - 1)] ?? look.colors[look.colors.length - 1];
      if (color) sheet.to = rgbOf(color);
    });
    const front = shape.sheets[layers - 1];
    this.dot.k.to = front.k;
    this.dot.dx.to = front.dx;
    this.dot.on.to = look.dot ? 1 : 0;
    this.size.to = clamp(look.size);
    if (!this.placed) {
      this.settle();
      // It comes on small and grows to its size.
      if (!snap) this.size.x = this.size.to * ARRIVE;
      this.placed = true;
    } else if (snap) {
      this.settle();
    }
  }

  // Everything straight to where it should be.
  private settle() {
    for (const l of this.lobes) {
      l.x.jump();
      l.r.jump();
      l.lift.jump();
    }
    for (const s of this.sheets) {
      s.k.jump();
      s.dx.jump();
      s.rgb = [...s.to];
    }
    this.size.jump();
    this.dot.on.jump();
    this.dot.k.jump();
    this.dot.dx.jump();
    this.toward = 0;
  }

  /** Whether it has got to where it should be, near enough to stop drawing. */
  get resting() {
    const near = (v: Val) => Math.abs(v.to - v.x) < 1e-4 && Math.abs(v.v) < 1e-3;
    return (
      this.lobes.every((l) => near(l.x) && near(l.r) && near(l.lift)) &&
      this.sheets.every(
        (s) => near(s.k) && near(s.dx) && s.rgb.every((v, i) => Math.abs(v - s.to[i]) < 0.5),
      ) &&
      near(this.size) &&
      near(this.dot.on) &&
      near(this.dot.k) &&
      near(this.dot.dx)
    );
  }

  /** Whether there's nothing left to draw while it's paused: it's where it
   *  should be, its own movement has stopped, and it leans as far toward the
   *  mouse as it's going to. */
  get quiet() {
    return this.resting && this.life < 0.01 && Math.abs(this.toward - this.pointer) < 0.002;
  }

  /** Moves it on by `dt` seconds and draws it. Held `still`, it's drawn where
   *  it should be, with no life in it. Not `alive`, its own movement slows to
   *  a stop where it is; changes of shape and color still play. */
  step(dt: number, still: boolean, alive = true) {
    if (!this.placed || !this.W) return;
    if (still) {
      this.settle();
    } else {
      this.life = approach(this.life, alive ? 1 : 0, SLOW, dt);
      this.t += dt * this.life;
      // In short steps, so a slow frame can't throw a spring.
      let left = Math.min(dt, 0.1);
      while (left > 1e-6) {
        const h = Math.min(left, 1 / 120);
        left -= h;
        this.lobes.forEach((l, j) => {
          const w = PLUME.w * (1 - PLUME.lag * j);
          l.x.pull(w, PLUME.z, h);
          l.r.pull(w, PLUME.z, h);
          l.lift.pull(w, PLUME.z, h);
        });
        for (const s of this.sheets) {
          s.k.pull(SHEET.w, SHEET.z, h);
          s.dx.pull(SHEET.w, SHEET.z, h);
        }
        this.size.pull(SIZE.w, SIZE.z, h);
        this.dot.on.pull(SHEET.w, SHEET.z, h);
        this.dot.k.pull(SHEET.w, SHEET.z, h);
        this.dot.dx.pull(SHEET.w, SHEET.z, h);
      }
      for (const s of this.sheets) {
        s.rgb = s.rgb.map((v, i) => approach(v, s.to[i], DYE, dt)) as Rgb;
      }
      this.toward = approach(this.toward, this.pointer, 3.5, dt);
    }
    this.draw(this.frame(still ? 0 : 1));
  }

  // Where everything is now, in px on the stage. `live` is 1 with its life in
  // it and 0 held still.
  private frame(live: number): Frame {
    const t = this.t;
    const lobes = this.lobes.map((l) => ({
      x: l.x.x,
      r: Math.max(0.02, l.r.x),
      lift: Math.max(1, l.lift.x),
    }));
    const { width, mid, hh } = boxOf(lobes);
    const { unit, middle } = placeOf(width, hh, clamp(this.size.x, 0.05, 1.2), this.W, this.H);
    const w = width * unit;
    const half = hh * unit;
    const cx = this.W / 2;
    const base = middle + half + live * Math.sin(t * HOVER_RATE + 0.6) * half * HOVER;
    const sway = live * Math.sin(t * 0.37 + 1.3) * SWAY * w;
    const lean = clamp(sway + this.toward * TOWARD * w, -LEAN_MOST * w, LEAN_MOST * w);

    const sheets: Frame["sheets"] = [];
    this.sheets.forEach((s, i) => {
      if (s.k.x < 0.015) return;
      const breath = i ? 1 + SHEET_BREATH * live * Math.sin(t * 0.5 + (i - 1) * 2.1) : 1;
      const k = s.k.x * breath;
      const dx = s.dx.x * w + (i ? leanOf(s.k.x) * lean : 0);
      // Each sheet breathes in its own time, and the breath runs along the
      // cloud, so two plumes standing in one place breathe as one.
      const at = (t + i * 2.3) * 0.55;
      const discs = lobes.map((l) => {
        const r = l.r * (1 + BREATH * live * Math.sin(at + l.x * 2.6));
        return {
          x: cx + (l.x - mid) * unit * k + dx,
          y: base - r * l.lift * unit * k,
          r: r * unit * k,
        };
      });
      sheets.push({ discs, k, color: hexOf(s.rgb) });
    });

    const dk = this.dot.k.x;
    const ring = ringOf(w, 2 * half * dk, RING_LEAST) * clamp(this.dot.on.x, 0, 1.3);
    return {
      base,
      sheets,
      dot: {
        x: cx + this.dot.dx.x * w + leanOf(dk) * lean,
        y: base - dk * half,
        r: ring,
      },
    };
  }

  private draw(f: Frame) {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    // Everything after this is drawn where the frame has the picture.
    const { z, dx, dy } = frameOf(this.view, this.W, this.H);
    c.setTransform(this.dpr * z, 0, 0, this.dpr * z, this.dpr * dx, this.dpr * dy);
    f.sheets.forEach((sheet, i) => {
      // The sheets in front only show where the back one is: they're cut off
      // at its edge, as the site's are.
      c.globalCompositeOperation = i ? "source-atop" : "source-over";
      c.fillStyle = sheet.color;
      for (const d of sheet.discs) {
        c.beginPath();
        c.arc(d.x, d.y, d.r, 0, TAU);
        c.fill();
      }
      // The ground under the plumes, down to the base.
      const first = sheet.discs[0];
      const last = sheet.discs[sheet.discs.length - 1];
      c.beginPath();
      c.moveTo(first.x, f.base);
      for (const d of sheet.discs) c.lineTo(d.x, d.y);
      c.lineTo(last.x, f.base);
      c.closePath();
      c.fill();
    });
    // The account is a hole in the cloud, and so is the line round it: what's
    // behind the cloud shows through, as on the site's clouds in the sky.
    if (f.dot.r > 0.3) {
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "#000";
      c.strokeStyle = "#000";
      c.lineWidth = Math.max(1, f.dot.r * 0.11);
      c.beginPath();
      c.arc(f.dot.x, f.dot.y, f.dot.r, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(f.dot.x, f.dot.y, f.dot.r * 0.51, 0, TAU);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  }
}
