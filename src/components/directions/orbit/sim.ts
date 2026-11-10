// The Orbit network: a few hundred people on a 2D canvas. Each chapter of the
// scroll story sets where everyone should be, and they ease there on springs.
// No libraries; every frame is O(n) in people.

import {
  ACCENT,
  type Accent,
  APPS,
  type AppDef,
  BOOK_CLUB_FIRST,
  FIRST,
  GARDENS,
  type Glyph,
  GREY,
  GROUPS,
  HUBS,
  INDOOR,
  INK,
  INK_2,
  LAST,
  NEW_GROUPS,
  PAPER,
  START,
} from "./data";

interface V {
  x: number;
  y: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Person {
  x: number;
  y: number;
  vx: number;
  vy: number;
  // Group in chapters 1 to 4 and its index in it; -1 for none.
  g: number;
  gi: number;
  // Group in chapter 5. People with no group join new ones there.
  g5: number;
  gi5: number;
  role: number;
  role5: number;
  // Home in open space, 0..1 of the screen.
  hx: number;
  hy: number;
  ph: number;
  ph2: number;
  k: number;
  size: number;
  delay: number;
  name: string;
  uid: number;
  friend: number;
  // Slot in a walled garden, chapter 1.
  sx: number;
  sy: number;
  alpha: number;
}

interface Group {
  name: string;
  short: string;
  members: number;
  accent: Accent;
  color: string;
  fresh: boolean;
  hub: number;
  n: number;
  n5: number;
  R: number;
  R5: number;
  x: number;
  y: number;
  s: number;
  dim: number;
  lab: number;
  seed: number;
  spin: number;
  comp: Rect | null;
}

interface Sat {
  def: AppDef;
  x: number;
  y: number;
  arr: number;
  th: number;
  ra: number;
  rb: number;
  tilt: number;
}

interface Frag {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  len: number;
  life: number;
  max: number;
}

interface Garden {
  rect: Rect;
  name: string;
  owner: string;
}

interface Layout {
  mobile: boolean;
  colRight: number;
  sp: number;
  dot: number;
  sb: number;
  gardens: Garden[];
  g2: V[];
  g3: V[];
  g5: V[];
  // Where the featured group sits in the apps chapter, and the two hosts it
  // moves between in the next.
  A3: V;
  A: V;
  B: V;
  zoneR: number;
  orbit: number;
  s3: number;
  s4: number;
  s5: number;
  // How far the apps' orbits shrink to fit a short picture.
  fit3: number;
  hubs: V[];
  hubSide: ("left" | "right")[];
  apps5: V[];
  // In the plain diagram, the empty spot for your own group.
  mine: V | null;
  // Start here once it's open: where it sits, and where each of the three
  // ways in sits from it.
  ask: V;
  ways: V[];
  // Half the width of each way's name, so a tap on the name counts.
  wayHalf: number[];
}

export interface HubPoint {
  x: number;
  y: number;
  side: "left" | "right";
}

export interface SimInfo {
  people: number;
  hubs: HubPoint[];
}

interface Options {
  sans: string;
  reduced: boolean;
  /** Room to keep clear along the top of the picture, for controls over it. */
  insetTop?: number;
  /**
   * Whether the last chapter hangs the network off three doors (one per
   * audience page). Without them it's a plain diagram: apps in a row, groups
   * above and below. Defaults to true, as in the first Orbit.
   */
  doors?: boolean;
  onInfo: (info: SimInfo) => void;
  /** Start here opened or closed. */
  onOpen?: (open: boolean) => void;
}

interface Hover {
  kind: "person" | "group" | "app";
  i: number;
}

const TAU = Math.PI * 2;
const GOLDEN = 2.399963229728653;
const STAGGER = 520;
const ORBIT_SPEED = 0.11;

// Per scene: [box, walls, free, apps, zones, net, friends]. Scene 0 is people
// before there are any groups; the stories start at scene 1, the walled
// gardens, and each chapter in data.ts names its scene.
const TARGETS: number[][] = [
  [0, 0, 0, 0, 0, 0, 1],
  [1, 1, 0, 0, 0, 0, 0],
  [0, 0, 1, 0, 0, 0, 0],
  [0, 0, 1, 1, 0, 0, 0],
  [0, 0, 1, 1, 1, 0, 0],
  [0, 0, 1, 1, 0, 1, 0],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Labels are in sentence case: "group account" reads "Group account".
const sentence = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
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

function mix(a: string, b: string, t: number) {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const bl = Math.round(lerp(pa & 255, pb & 255, t));
  return `rgb(${r} ${g} ${bl})`;
}

// Push circles apart until none overlap, keeping each inside the box. Runs
// once per layout, for a dozen or two circles.
function relax(pos: V[], rad: number[], fixed: { p: V; r: number }[], box: Rect, pad: number) {
  for (let it = 0; it < 200; it++) {
    for (let i = 0; i < pos.length; i++) {
      const a = pos[i];
      for (let j = i + 1; j < pos.length; j++) {
        const b = pos[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = rad[i] + rad[j] + pad;
        if (d < min) {
          const push = (min - d) / 2;
          a.x -= (dx / d) * push;
          a.y -= (dy / d) * push;
          b.x += (dx / d) * push;
          b.y += (dy / d) * push;
        }
      }
      for (const f of fixed) {
        const dx = a.x - f.p.x;
        const dy = a.y - f.p.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = rad[i] + f.r + pad;
        if (d < min) {
          a.x += (dx / d) * (min - d);
          a.y += (dy / d) * (min - d);
        }
      }
      const m = Math.min(rad[i] * 0.75, box.w / 2, box.h / 2);
      a.x = clamp(a.x, box.x + m, box.x + box.w - m);
      a.y = clamp(a.y, box.y + m, box.y + box.h - m);
    }
  }
}

export class OrbitSim {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private opts: Options;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private people: Person[] = [];
  private groups: Group[] = [];
  private members: number[][] = [];
  private members5: number[][] = [];
  private sats: Sat[] = [];
  private frags: Frag[] = [];
  private L: Layout | null = null;
  private ch = 1;
  private prevCh = 1;
  private chAt = 0;
  private local = 0;
  private t = 0;
  private last = 0;
  private raf = 0;
  private inView = true;
  private pageVisible = true;
  private built = "";
  private first = true;
  private quiet: Rect | null = null;
  // On phones: where each scene's text starts, and where the controls under
  // the text start.
  private floors: (number | null)[] = TARGETS.map(() => null);
  private ground: number | null = null;
  private laidAt = 0;
  private v = { box: 0, walls: 0, free: 0, apps: 0, zones: 0, net: 0, friends: 0, travel: 0 };
  private pointer = { x: -1e4, y: -1e4, on: false };
  private hover: Hover | null = null;
  private focus = -1;
  private hubHover = -1;
  // In the plain diagram, which way in the pointer is on (an index into
  // HUBS), so the groups it's for stand out.
  private door = -1;
  // Start here: how far the picture has zoomed in on it (0 to 1), where it's
  // heading, and which of the three ways in around it the pointer is on.
  private zoom = 0;
  private zoomTo = 0;
  private pathHover = -1;
  private mineHover = false;
  private buckets: number[][] = Array.from({ length: 6 * 11 }, () => []);
  private tmp: V = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement, opts: Options) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    this.ctx = ctx;
    this.canvas = canvas;
    this.opts = opts;
  }

  // ---------------------------------------------------------------- control

  resize(w: number, h: number) {
    if (w < 1 || h < 1) return;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    const tier = w < 760 ? "s" : w < 1100 ? "m" : "l";
    if (tier !== this.built) this.build(tier);
    this.layout();
    this.kick();
  }

  setScroll(ch: number, local: number) {
    this.local = local;
    if (ch !== this.ch) {
      if (this.ch === 1 && ch > 1 && this.v.walls > 0.3 && !this.opts.reduced) this.shatter();
      if (this.ch === 1 && ch > 1) this.v.walls = 0;
      this.prevCh = this.ch;
      this.ch = ch;
      this.chAt = performance.now();
      this.focus = -1;
      this.open(false);
    }
    this.kick();
  }

  // The area under the first screen's headline, kept quiet so it reads.
  setQuiet(r: Rect | null) {
    this.quiet = r;
  }

  // On phones, where a scene's text starts, so its picture fits in the room
  // between the header and the text. Each scene keeps its own, since some
  // chapters say more than others.
  setFloor(scene: number, y: number | null) {
    const next = y === null ? null : Math.round(y);
    const was = this.floors[scene] ?? null;
    if (next === was || (next !== null && was !== null && Math.abs(next - was) < 2)) return;
    this.floors[scene] = next;
    if (!this.L?.mobile) return;
    // Moments after the first layout, place everyone again rather than glide.
    if (performance.now() - this.laidAt < 800) this.first = true;
    this.layout();
    this.kick();
  }

  // On phones, where the controls under the text start. With Start here open
  // the text steps back, and the ways in get the room down to here.
  setGround(y: number | null) {
    const next = y === null ? null : Math.round(y);
    if (next === this.ground) return;
    this.ground = next;
    if (!this.L?.mobile) return;
    this.layout();
    this.kick();
  }

  setInView(on: boolean) {
    this.inView = on;
    this.kick();
  }

  setPageVisible(on: boolean) {
    this.pageVisible = on;
    this.kick();
  }

  setHubHover(i: number) {
    this.hubHover = i;
    this.kick();
  }

  pointerMove(x: number, y: number, touch: boolean) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.on = !touch;
    this.kick();
  }

  pointerLeave() {
    this.pointer.on = false;
    this.hover = null;
    this.canvas.style.cursor = "";
    this.kick();
  }

  click(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
    const hit = this.hitGroup(x, y);
    if (hit >= 0 && (this.ch === 2 || this.ch === 5)) {
      this.focus = this.focus === hit ? -1 : hit;
    } else {
      this.focus = -1;
    }
    this.kick();
  }

  /**
   * A tap on the last chapter's plain diagram. Returns the page to open (a
   * group opens the page for groups like it, Your app the one for app
   * makers, and once Start here is open, each of the three ways in around
   * it), true when the tap opened or closed Start here, or null when the
   * picture has nothing there and the tap should move the story.
   */
  tap(x: number, y: number): string | true | null {
    if (!this.plain()) return null;
    if (this.zoomTo) {
      const p = this.pathHit(x, y);
      if (p >= 0) return HUBS[p].href;
      if (!this.mineHit(x, y)) this.open(false);
      this.kick();
      return true;
    }
    if (this.mineHit(x, y)) {
      this.open(true);
      this.hover = null;
      this.kick();
      return true;
    }
    const d = this.doorHit(x, y);
    return d >= 0 ? HUBS[d].href : null;
  }

  /** Close Start here, if it's open. True if it was. */
  unzoom() {
    if (!this.zoomTo) return false;
    this.open(false);
    this.kick();
    return true;
  }

  private open(on: boolean) {
    const to = on ? 1 : 0;
    if (to === this.zoomTo) return;
    this.zoomTo = to;
    this.opts.onOpen?.(on);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.inView = false;
  }

  // Start the loop. In reduced motion this draws one settled frame.
  private kick() {
    if (this.raf || !this.L) return;
    if (!this.inView || !this.pageVisible) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    const snap = this.opts.reduced;
    if (!snap) this.t += dt;
    this.update(dt, now, snap);
    this.draw(now);
    if (!snap && this.inView && this.pageVisible) {
      this.raf = requestAnimationFrame(this.frame);
    }
  };

  // ------------------------------------------------------------------ build

  private build(tier: string) {
    this.built = tier;
    const r = rng(11);
    const scale = tier === "s" ? 0.8 : tier === "m" ? 1.1 : 1.45;
    const groups: Group[] = [];
    const people: Person[] = [];
    const make = (): Person => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      g: -1,
      gi: 0,
      g5: -1,
      gi5: 0,
      role: 0,
      role5: 0,
      hx: 0,
      hy: 0,
      ph: r() * TAU,
      ph2: r() * TAU,
      k: 0.75 + r() * 0.55,
      size: 0.85 + r() * 0.35,
      delay: r(),
      name: `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}.`,
      uid: 10000 + Math.floor(r() * 89999),
      friend: -1,
      sx: 0,
      sy: 0,
      alpha: 1,
    });
    const roleOf = (gi: number, n: number) => {
      const admins = n > 40 ? 2 : 1;
      const mods = n > 28 ? 4 : 2;
      return gi < admins ? 2 : gi < admins + mods ? 1 : 0;
    };
    const group = (
      name: string,
      short: string,
      members: number,
      accent: Accent,
      hub: number,
      n: number,
      n5: number,
      fresh: boolean,
    ): Group => ({
      name,
      short,
      members,
      accent,
      color: ACCENT[accent],
      fresh,
      hub,
      n,
      n5,
      R: 0,
      R5: 0,
      x: 0,
      y: 0,
      s: 1,
      dim: 1,
      lab: 0,
      seed: r() * TAU,
      spin: r() * TAU,
      comp: null,
    });
    GROUPS.forEach((d, gIndex) => {
      const n = Math.max(10, Math.round(d.dots * scale));
      groups.push(group(d.name, d.short, d.members, d.accent, d.hub, n, n, false));
      for (let i = 0; i < n; i++) {
        const p = make();
        p.g = gIndex;
        p.gi = i;
        if (gIndex === 0) {
          const first = BOOK_CLUB_FIRST[(i * 7 + 3) % BOOK_CLUB_FIRST.length];
          p.name = `${first} ${p.name.split(" ")[1]}`;
        }
        p.g5 = gIndex;
        p.gi5 = i;
        p.role = roleOf(i, n);
        p.role5 = p.role;
        people.push(p);
      }
    });
    const perNew = tier === "s" ? 9 : tier === "m" ? 11 : 14;
    for (const d of NEW_GROUPS) {
      groups.push(group(d.name, d.short, 0, d.accent, d.hub, 0, perNew, true));
    }
    const loners = tier === "s" ? 40 : tier === "m" ? 56 : 72;
    for (let i = 0; i < loners; i++) {
      const p = make();
      const j = Math.floor(i / perNew);
      if (j < NEW_GROUPS.length) {
        p.g5 = GROUPS.length + j;
        p.gi5 = i % perNew;
        p.role5 = roleOf(p.gi5, perNew);
      }
      people.push(p);
    }

    // Homes: a jittered grid, shuffled, so open space looks evenly open.
    const N = people.length;
    const aspect = tier === "s" ? 0.5 : 1.6;
    const cols = Math.max(1, Math.round(Math.sqrt(N * aspect)));
    const rows = Math.ceil(N / cols);
    const cells = Array.from({ length: cols * rows }, (_, i) => i);
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    people.forEach((p, i) => {
      const c = cells[i];
      p.hx = 0.03 + (((c % cols) + 0.15 + r() * 0.7) / cols) * 0.94;
      p.hy = 0.05 + ((Math.floor(c / cols) + 0.15 + r() * 0.7) / rows) * 0.9;
    });
    // About half the people know a near neighbour. Found once, not per frame.
    for (let i = 0; i < N; i++) {
      if (r() > 0.55) continue;
      let best = -1;
      let bd = Number.POSITIVE_INFINITY;
      for (let j = 0; j < N; j++) {
        if (j === i) continue;
        const d = (people[i].hx - people[j].hx) ** 2 + ((people[i].hy - people[j].hy) * 0.6) ** 2;
        if (d < bd) {
          bd = d;
          best = j;
        }
      }
      people[i].friend = best;
    }

    this.people = people;
    this.groups = groups;
    this.members = groups.map(() => []);
    this.members5 = groups.map(() => []);
    people.forEach((p, i) => {
      if (p.g >= 0) this.members[p.g].push(i);
      if (p.g5 >= 0) this.members5[p.g5].push(i);
    });
    this.sats = APPS.map((def, i) => ({
      def,
      x: 0,
      y: 0,
      arr: 0,
      th: 0.5 + (i * TAU) / 5,
      ra: 0,
      rb: 0,
      tilt: -0.42 + i * 0.2,
    }));
    this.first = true;
  }

  // ----------------------------------------------------------------- layout

  private layout() {
    const { W, H } = this;
    // Phones, and tablets held upright, stack the story under the picture.
    const mobile = W < 760 || (W < 1100 && H > W);
    let colRight = 0;
    const inset = this.opts.insetTop ?? 0;
    // The picture's room in each scene. On phones the text sits under it: the
    // picture takes the top half of the screen, or less in a scene whose text
    // starts higher than that, once the page has said where it starts. Phones
    // keep their controls low and the header clear, so it needs no extra room
    // at the top.
    const top = 78;
    const half = Math.max(240, H * 0.53 - top);
    let regionOf: (scene: number) => Rect;
    if (mobile) {
      regionOf = (scene) => {
        const floor = this.floors[scene];
        const h = floor === null ? half : clamp(floor - 12 - top, 150, half);
        return { x: 18, y: top, w: W - 36, h };
      };
    } else {
      const colLeft = clamp(W * 0.05, 20, 72);
      const colW = clamp(W * 0.26, 280, 380);
      colRight = colLeft + colW;
      const x0 = Math.max(colRight + 48, W * 0.36);
      // Below 1180px the notes sit higher, clear of the switcher bar.
      const bottom = W < 1180 ? 200 : 150;
      const y0 = 104 + inset;
      const wide = { x: x0, y: y0, w: W - 100 - x0, h: H - y0 - bottom };
      regionOf = () => wide;
    }
    const relIn =
      (r: Rect) =>
      (x: number, y: number): V => ({ x: r.x + x * r.w, y: r.y + y * r.h });
    const region = regionOf(1);
    const rel = relIn(region);
    const sp = mobile ? clamp(region.w / 56, 6.4, 9) : clamp(region.w / 84, 8, 11.5);
    const dot = mobile ? (W > 600 ? 2 : 1.7) : 2.05;
    for (const g of this.groups) {
      g.R = sp * Math.sqrt(Math.max(g.n, 1) / Math.PI) * 1.16;
      g.R5 = sp * Math.sqrt(g.n5 / Math.PI) * 1.16;
    }

    // Chapter 1: walled gardens. Each group is a column block in a box.
    // Phones keep the boxes short, so the squares can be bigger and the two
    // lower boxes come out wide enough for their names.
    const gardenRows = mobile ? [8, 5, 5] : [12, 10, 8];
    const plan = GARDENS.map((gd, k) => {
      const gids: number[] = [];
      this.groups.forEach((g, i) => {
        if (!g.fresh && GROUPS[i].garden === k) gids.push(i);
      });
      // The book club sits at the right end of its box, clear of the
      // product tab, so its name can hang off it.
      if (gids[0] === 0) gids.push(gids.shift() as number);
      const rows = gardenRows[k];
      const cols = gids.map((i) => Math.ceil(this.groups[i].n / rows));
      return { gd, gids, rows, cols };
    });
    const fcUnits = plan[0].cols.reduce((a, b) => a + b, 0) + (plan[0].cols.length - 1) * 1.4 + 2.6;
    // Phones stack the boxes: FriendCorp on top with the book club's name
    // beside it, the other two in a row below, small enough to fit above the
    // chapter's text. Top to bottom: a tab, FriendCorp, its caption and the
    // next tab, the row, its caption.
    // Room for the book club's name beside the box: the leader, then the
    // name as drawIndoorTitle sets it (12.5px, a touch larger on phones).
    this.ctx.font = `500 14px ${this.opts.sans}`;
    this.ctx.letterSpacing = "0px";
    const LABEL_ROOM = this.ctx.measureText(this.groups[0].name).width + 21 + 8;
    const stackRows = gardenRows[0] + Math.max(gardenRows[1], gardenRows[2]) + 5.2;
    // The boxes fill the room above the chapter's text when the page has said
    // where that starts, and otherwise the top half of the screen.
    const floor1 = this.floors[1];
    const stackH = Math.max(160, (floor1 !== null ? floor1 - 24 : H * 0.53) - region.y);
    const sb = mobile
      ? clamp(
          Math.min((region.w - LABEL_ROOM - 10) / fcUnits, (stackH - 84) / stackRows),
          5,
          W > 600 ? 15 : 11,
        )
      : clamp((region.w * 0.5) / fcUnits, 7, 13);
    // A box is never narrower than its own product tab; any extra room is
    // shared out on both sides of the groups inside.
    const sizes = plan.map((pl) => {
      const inner = (pl.cols.reduce((a, b) => a + b, 0) + (pl.cols.length - 1) * 1.4) * sb;
      return {
        inner,
        w: Math.max(inner + 2.6 * sb, this.tabWidth(pl.gd.name, mobile) + 4),
        h: (pl.rows + 2.6) * sb,
      };
    });
    let corners: V[];
    if (mobile) {
      const [fc, a, b] = sizes;
      const total = 18 + fc.h + 48 + Math.max(a.h, b.h) + 18;
      const top = region.y + 18 + Math.max(0, (stackH - total) / 2);
      const rowX = region.x + (region.w - (a.w + 24 + b.w)) / 2;
      corners = [
        { x: region.x + (region.w - fc.w - LABEL_ROOM) / 2, y: top },
        { x: rowX, y: top + fc.h + 48 },
        { x: rowX + a.w + 24, y: top + fc.h + 48 },
      ];
    } else {
      const anchors = [rel(0.27, 0.42), rel(0.8, 0.18), rel(0.62, 0.84)];
      corners = anchors.map((p, k) => ({
        x: clamp(p.x - sizes[k].w / 2, region.x, region.x + region.w - sizes[k].w),
        y: p.y - sizes[k].h / 2,
      }));
    }
    const gardens: Garden[] = plan.map((pl, k) => {
      const pad = sb * 1.3;
      const { w, h, inner } = sizes[k];
      const { x, y } = corners[k];
      let cx = x + (w - inner) / 2;
      pl.gids.forEach((gid, j) => {
        const g = this.groups[gid];
        const cw = pl.cols[j] * sb;
        g.comp = { x: cx, y: y + pad, w: cw, h: pl.rows * sb };
        for (const pi of this.members[gid]) {
          const p = this.people[pi];
          p.sx = cx + Math.floor(p.gi / pl.rows) * sb + sb / 2;
          p.sy = y + pad + (p.gi % pl.rows) * sb + sb / 2;
        }
        cx += cw + sb * 1.4;
      });
      return { rect: { x, y, w, h }, name: pl.gd.name, owner: pl.gd.owner };
    });

    // Chapter 2: free groups, spread over the region.
    const seeds2 = mobile
      ? [
          [0.28, 0.2],
          [0.78, 0.1],
          [0.8, 0.46],
          [0.44, 0.52],
          [0.16, 0.86],
          [0.8, 0.86],
          [0.12, 0.52],
          [0.5, 0.9],
          [0.62, 0.28],
        ]
      : [
          [0.2, 0.4],
          [0.78, 0.1],
          [0.94, 0.44],
          [0.6, 0.46],
          [0.14, 0.9],
          [0.44, 0.1],
          [0.94, 0.8],
          [0.68, 0.94],
          [0.4, 0.76],
        ];
    const region2 = regionOf(2);
    const rel2 = relIn(region2);
    const g2 = seeds2.map(([x, y]) => rel2(x, y));
    const real = this.groups.filter((g) => !g.fresh);
    relax(
      g2,
      real.map((g) =>
        Math.max(g.R + (mobile ? 12 : 22), mobile ? g.short.length * 3.3 : g.name.length * 3.6),
      ),
      [],
      { ...region2, h: region2.h - (mobile ? 16 : 30) },
      mobile ? 4 : 12,
    );
    // Room on the left for the figure notes on the first free group.
    if (!mobile) g2[0].x = Math.max(g2[0].x, region2.x + this.groups[0].R + 120);

    // Chapters 3 and 4: one group up close, the rest pushed back.
    const R0 = this.groups[0].R;
    const s3 = mobile ? 1.22 : 1.4;
    const s4 = mobile ? 0.9 : 1.05;
    const orbit = R0 * s3 + (mobile ? 12 : 20);
    const region3 = regionOf(3);
    const region4 = regionOf(4);
    let A3 = relIn(region3)(0.3, 0.5);
    let A = relIn(region4)(0.3, 0.5);
    let B = relIn(region4)(0.74, 0.58);
    let zoneR = R0 * s4 + (mobile ? 20 : 34);
    let fit3 = 1;
    if (mobile) {
      // The apps' orbits sit high in the picture. If the text starts too high
      // for the widest of them, the group moves up, and then the orbits
      // shrink, so they stay between the header and the text.
      const reach = Math.max(
        ...this.sats.map((s, i) => {
          if (s.def.late) return 0;
          const ra = orbit * (1.3 + i * 0.3);
          return Math.hypot(ra * Math.sin(s.tilt), ra * (0.5 + i * 0.07) * Math.cos(s.tilt));
        }),
      );
      const bottom3 = region3.y + region3.h;
      fit3 = clamp((bottom3 - 68) / (2 * reach), 0.6, 1);
      A3 = { x: W / 2, y: Math.min(top + half * 0.37, bottom3 - reach * fit3) };
      // The two hosts stack, small enough that the group's name fits above
      // the first and the second's tag ends above the text.
      zoneR = clamp((region4.h - 52) / 3.71, R0 * s4 + 8, zoneR);
      const bottom4 = region4.y + region4.h;
      const by = Math.min(top + half * 0.8, bottom4 - (zoneR * 0.71 + 30));
      const ay = clamp(top + half * 0.37, top + 22 + zoneR, by - zoneR * 2);
      A = { x: W / 2, y: ay };
      B = { x: W / 2, y: by };
    }
    const g3 = g2.map((p, i) => {
      if (i === 0) return { ...A3 };
      const dx = p.x - A3.x;
      const dy = p.y - A3.y;
      const d = Math.hypot(dx, dy) || 1;
      const want = Math.max(d * 1.3, orbit * 2.9);
      return { x: A3.x + (dx / d) * want, y: A3.y + (dy / d) * want };
    });

    // Chapter 5: the constellation, hung off three doors, or without them, the
    // plain diagram (see network()).
    const doors = this.opts.doors ?? true;
    const region5 = regionOf(5);
    const rel5 = relIn(region5);
    const net = doors
      ? this.doorLayout(rel5, region5, mobile)
      : this.rowLayout(rel5, region5, mobile);
    const { hubs, hubSide, g5, apps5, mine } = net;
    const s5 = mobile ? 0.72 : 0.82;
    const { ask, ways, wayHalf } = this.fanLayout(region5, mobile);

    this.L = {
      mobile,
      colRight,
      sp,
      dot,
      sb,
      gardens,
      g2,
      g3,
      g5,
      A3,
      A,
      B,
      zoneR,
      orbit,
      s3,
      s4,
      s5,
      fit3,
      hubs,
      hubSide,
      apps5,
      mine,
      ask,
      ways,
      wayHalf,
    };

    if (!this.laidAt) this.laidAt = performance.now();
    if (this.first) {
      this.first = false;
      for (const p of this.people) {
        this.target(p, this.ch, 0, this.tmp);
        p.x = this.tmp.x;
        p.y = this.tmp.y;
      }
      this.groups.forEach((g, i) => {
        const p = g.comp ? { x: g.comp.x + g.comp.w / 2, y: g.comp.y + g.comp.h / 2 } : g5[i];
        g.x = p.x;
        g.y = p.y;
      });
      for (const s of this.sats) {
        s.x = region.x + region.w * 2;
        s.y = region.y;
      }
    }

    this.opts.onInfo({
      people: this.people.length,
      hubs: hubs.map((p, i) => ({ x: p.x, y: p.y, side: hubSide[i] })),
    });
  }

  // How big a group is drawn in the last chapter, with room for its name.
  private rad5(mobile: boolean) {
    const s5 = mobile ? 0.72 : 0.82;
    return this.groups.map((g) =>
      Math.max(g.R5 * s5 + (mobile ? 6 : 16), mobile ? 0 : g.short.length * 3.6),
    );
  }

  // The first Orbit's last chapter: the constellation, hung off three doors.
  // The doors' labels are HTML; circles along each label keep groups off it.
  private doorLayout(rel: (x: number, y: number) => V, region: Rect, mobile: boolean) {
    const hubs = mobile
      ? [rel(0.04, 0.03), rel(0.96, 0.5), rel(0.04, 0.97)]
      : [rel(0.02, 0.04), rel(0.98, 0.06), rel(0.36, 1)];
    const hubSide: ("left" | "right")[] = ["right", "left", "right"];
    const labelW = mobile ? 120 : 190;
    const fixed: { p: V; r: number }[] = [];
    hubs.forEach((p, i) => {
      const dir = hubSide[i] === "right" ? 1 : -1;
      fixed.push({ p, r: mobile ? 24 : 40 });
      const step = mobile ? 26 : 34;
      for (let x = 30; x < labelW; x += step) {
        fixed.push({ p: { x: p.x + dir * x, y: p.y }, r: mobile ? 15 : 22 });
      }
    });
    const seeds5 = mobile
      ? [
          [0.5, 0.36],
          [0.82, 0.76],
          [0.3, 0.26],
          [0.8, 0.22],
          [0.62, 0.06],
          [0.94, 0.92],
          [0.1, 0.42],
          [0.16, 0.7],
          [0.62, 0.95],
          [0.9, 0.04],
          [0.62, 0.66],
          [0.4, 0.84],
        ]
      : [
          [0.5, 0.36],
          [0.86, 0.44],
          [0.2, 0.38],
          [0.7, 0.18],
          [0.32, 0.12],
          [0.94, 0.76],
          [0.06, 0.6],
          [0.16, 0.82],
          [0.78, 0.86],
          [0.06, 0.3],
          [0.66, 0.46],
          [0.98, 0.28],
        ];
    const apps5Seeds = mobile
      ? [
          [0.3, 0.52],
          [0.5, 0.58],
          [0.28, 0.66],
          [0.66, 0.5],
          [0.44, 0.72],
          [0.6, 0.8],
        ]
      : [
          [0.3, 0.6],
          [0.42, 0.66],
          [0.56, 0.62],
          [0.66, 0.72],
          [0.36, 0.82],
          [0.56, 0.84],
        ];
    const items5 = [...seeds5, ...apps5Seeds].map(([x, y]) => rel(x, y));
    const rad5 = [...this.rad5(mobile), ...apps5Seeds.map(() => (mobile ? 16 : 34))];
    relax(
      items5,
      rad5,
      fixed,
      { x: region.x - 6, y: region.y - 6, w: region.w + 12, h: region.h + 12 },
      mobile ? 3 : 8,
    );
    const g5 = items5.slice(0, this.groups.length);
    const apps5 = items5.slice(this.groups.length);
    return { hubs, hubSide, g5, apps5, mine: null };
  }

  // The last chapter as a plain diagram. The apps sit in a row across the
  // middle, in an order that keeps apps sharing a group side by side. Each
  // group sits above or below the row, over the apps it uses, so the lines
  // between them stay short. The book club, which uses most of them, goes on
  // top in the middle.
  private rowLayout(rel: (x: number, y: number) => V, region: Rect, mobile: boolean) {
    const slots = [0, 1, 2, 4, 3, 5];
    const n = APPS.length;
    const slotX = (i: number) => 0.06 + ((slots[i] ?? i) + 0.5) * (0.88 / n);
    const over = (gi: number) => {
      const xs = APPS.flatMap((a, i) => (a.links.includes(gi) ? [slotX(i)] : []));
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0.5;
    };
    const rest = this.groups
      .map((_, i) => i)
      .filter((i) => i > 0)
      .sort((a, b) => over(a) - over(b));
    // The bottom row sits high enough that Start here's name stays inside
    // the picture. On phones the chapter's text starts right under it.
    const below = this.mineR(mobile) + (mobile ? 24 : 48);
    const top = mobile ? Math.max(0.12, 26 / region.h) : 0.13;
    const bottom = Math.min(mobile ? 0.84 : 0.87, 1 - below / region.h);
    // The apps go halfway between the rows. On a short phone they sit a
    // little higher, so Your app's two lines clear Start here under it.
    const mid = mobile ? Math.min((top + bottom) / 2, bottom - 76 / region.h) : 0.5;
    const rad = this.rad5(mobile);
    const pad = mobile ? 3 : 8;
    const rows: number[][] = [[0], []];
    rest.forEach((gi, k) => {
      rows[k % 2 === 0 ? 1 : 0].push(gi);
    });
    const apps5 = APPS.map((_, i) => rel(slotX(i), mid));
    const g5: V[] = this.groups.map(() => ({ x: 0, y: 0 }));
    // Start here ends the bottom row (-1 below), under Your app.
    const MINE = -1;
    const mineRoom = this.mineR(mobile) + (mobile ? 10 : 22);
    const radOf = (gi: number) => (gi === MINE ? mineRoom : rad[gi]);
    const overOf = (gi: number) => (gi === MINE ? 0.97 : over(gi));
    let mine: V = rel(0.95, bottom);
    rows.forEach((row, r) => {
      // Along the row, each group as close over its apps as there's room for:
      // left to right, then the whole row shifted back inside the picture.
      const order = [...row].sort((a, b) => over(a) - over(b));
      if (r === 1) order.push(MINE);
      const xs = order.map((gi) => region.x + overOf(gi) * region.w);
      for (let k = 1; k < xs.length; k++) {
        const gap = radOf(order[k - 1]) + radOf(order[k]) + pad;
        xs[k] = Math.max(xs[k], xs[k - 1] + gap);
      }
      const left = region.x + radOf(order[0]) * 0.75;
      const right = region.x + region.w - radOf(order[order.length - 1]) * 0.75;
      const shift = Math.max(Math.min(0, right - xs[xs.length - 1]), left - xs[0]);
      const y = rel(0, r === 0 ? top : bottom).y;
      order.forEach((gi, k) => {
        if (gi === MINE) mine = { x: xs[k] + shift, y };
        else g5[gi] = { x: xs[k] + shift, y };
      });
    });
    relax(
      g5,
      rad,
      [...apps5.map((p) => ({ p, r: mobile ? 18 : 40 })), { p: mine, r: mineRoom }],
      { x: region.x - 6, y: region.y - 6, w: region.w + 12, h: region.h + 12 },
      pad,
    );
    return { hubs: [] as V[], hubSide: [] as ("left" | "right")[], g5, apps5, mine };
  }

  // Start here once it's open: it moves to the middle of the picture, with
  // the three ways in around it, two above and one below. On phones the
  // chapter's text steps back while it's open, so they get the room down to
  // the controls, and sit as far apart as the screen and their names allow.
  private fanLayout(region: Rect, mobile: boolean) {
    const c = this.ctx;
    c.letterSpacing = "0px";
    // Each name and address as drawPaths sets them.
    const wayHalf = HUBS.map((h) => {
      c.font = `600 ${mobile ? 13 : 15}px ${this.opts.sans}`;
      const name = c.measureText(h.intent).width;
      c.font = `400 ${mobile ? 11 : 11.5}px ${this.opts.sans}`;
      return Math.max(name, c.measureText(h.path).width) / 2;
    });
    const r = this.mineR(mobile) * this.askScale(mobile);
    if (!mobile) {
      const ways = [-150, -30, 90].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return { x: Math.cos(a) * (r + 108), y: Math.sin(a) * (r + 108) };
      });
      const ask = { x: region.x + region.w / 2, y: region.y + region.h / 2 };
      return { ask, ways, wayHalf };
    }
    // The two above are as far apart as the screen allows with their names
    // centred on them. The one below hangs under Start here's name and its
    // question, with a stretch of line between.
    const side = Math.min(this.W / 2 - Math.max(wayHalf[0], wayHalf[1]) - 10, 112);
    const up = side * 0.58;
    const down = r + 78;
    // From the top of the names above to the bottom of the address below.
    const above = up + 50;
    const under = down + 50;
    const top = region.y + 4;
    const room = (this.ground ?? region.y + region.h) - 10 - top;
    const ask = { x: this.W / 2, y: top + Math.max(0, (room - above - under) * 0.45) + above };
    const ways = [
      { x: -side, y: -up },
      { x: side, y: -up },
      { x: 0, y: down },
    ];
    return { ask, ways, wayHalf };
  }

  // ----------------------------------------------------------------- update

  private travelPoint(u: number, out: V) {
    const L = this.L;
    if (!L) return;
    const { A, B } = L;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const bend = L.mobile ? 0.3 : -0.26;
    const cx = (A.x + B.x) / 2 - dy * bend;
    const cy = (A.y + B.y) / 2 + dx * bend;
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const c = u * u;
    out.x = a * A.x + b * cx + c * B.x;
    out.y = a * A.y + b * cy + c * B.y;
  }

  private orbitScale() {
    const L = this.L;
    if (!L) return 1;
    if (this.ch === 4) return L.mobile ? 0.62 : 0.8;
    return this.ch === 3 ? L.fit3 : 1;
  }

  private update(dt: number, now: number, snap: boolean) {
    const L = this.L;
    if (!L) return;
    const ch = this.ch;
    const tg = TARGETS[ch];
    const v = this.v;
    const ease = (cur: number, target: number, r = 3.2) =>
      snap ? target : approach(cur, target, r, dt);
    v.box = ease(v.box, tg[0], 3.6);
    v.walls = ch === 1 ? ease(v.walls, 1, 1.5) : ease(v.walls, 0, 5);
    v.free = ease(v.free, tg[2], 2.6);
    v.apps = ease(v.apps, tg[3]);
    v.zones = ease(v.zones, tg[4]);
    v.net = ease(v.net, tg[5], 2.4);
    v.friends = ease(v.friends, tg[6], 2);
    this.zoom = ease(this.zoom, ch === 5 ? this.zoomTo : 0, 3.4);
    const travelTarget = ch === 4 ? smooth(0.06, 0.5, this.local) : ch === 5 ? 1 : 0;
    v.travel = ease(v.travel, travelTarget, 2.4);

    // Groups.
    const gr = 2.8;
    this.groups.forEach((g, i) => {
      let tx: number;
      let ty: number;
      let s = 1;
      let dim = 1;
      let lab = 0;
      if (ch <= 1) {
        const c = g.comp;
        tx = c ? c.x + c.w / 2 : L.g5[i].x;
        ty = c ? c.y + c.h / 2 : L.g5[i].y;
      } else if (ch === 2) {
        tx = g.fresh ? L.g5[i].x : L.g2[i].x;
        ty = g.fresh ? L.g5[i].y : L.g2[i].y;
        lab = g.fresh ? 0 : 1;
      } else if (ch === 3 || ch === 4) {
        if (i === 0) {
          if (ch === 4) {
            this.travelPoint(v.travel, this.tmp);
            tx = this.tmp.x;
            ty = this.tmp.y;
            s = L.s4;
          } else {
            tx = L.A3.x;
            ty = L.A3.y;
            s = L.s3;
          }
          lab = 1;
        } else {
          const p = g.fresh ? L.g5[i] : L.g3[i];
          tx = p.x;
          ty = p.y;
          s = 0.6;
          // On phones the featured group stands alone; the rest are a trace.
          dim = L.mobile ? (ch === 4 ? 0.05 : 0.08) : ch === 4 ? 0.16 : 0.24;
        }
      } else {
        tx = L.g5[i].x;
        ty = L.g5[i].y;
        s = L.s5;
        lab = L.mobile ? 0 : 1;
      }
      if (this.focus >= 0 && this.focus !== i) dim *= 0.3;
      if (ch === 5 && this.door >= 0 && !this.forDoor(i, this.door)) dim *= 0.3;
      const follow = i === 0 && ch === 4 ? 7 : gr;
      g.x = ease(g.x, tx, follow);
      g.y = ease(g.y, ty, follow);
      g.s = ease(g.s, s, gr);
      g.dim = ease(g.dim, dim, 4);
      g.lab = ease(g.lab, lab, 4);
    });

    // Apps.
    const riv = this.groups[0];
    const os = this.orbitScale();
    const far = Math.max(this.W, this.H) * 0.9;
    this.sats.forEach((s, i) => {
      let arr = 0;
      if (ch === 3) arr = !s.def.late && this.local > 0.02 + i * 0.07 ? 1 : 0;
      else if (ch === 4) arr = s.def.late ? 0 : 1;
      else if (ch === 5) arr = 1;
      s.arr = ease(s.arr, arr, 3);
      if (!snap) s.th += ORBIT_SPEED * dt;
      s.ra = L.orbit * os * (1.3 + i * 0.3);
      s.rb = s.ra * (0.5 + i * 0.07);
      let tx: number;
      let ty: number;
      if (ch === 5) {
        const p = L.apps5[i];
        tx = p.x + Math.sin(this.t * 0.4 + i) * 3;
        ty = p.y + Math.cos(this.t * 0.35 + i * 2) * 3;
      } else if (arr > 0 || s.arr > 0.02) {
        const c = Math.cos(s.th) * s.ra;
        const d = Math.sin(s.th) * s.rb;
        const ct = Math.cos(s.tilt);
        const st = Math.sin(s.tilt);
        tx = riv.x + c * ct - d * st;
        ty = riv.y + c * st + d * ct;
        if (arr === 0) {
          tx = riv.x + (tx - riv.x) * 2.6;
          ty = riv.y + (ty - riv.y) * 2.6;
        }
      } else {
        const a = -0.6 + i * 0.9;
        tx = riv.x + Math.cos(a) * far;
        ty = riv.y + Math.sin(a) * far;
      }
      const sr = ch === 5 ? 2.4 : s.arr > 0.6 ? 6 : 2.2;
      s.x = ease(s.x, tx, sr);
      s.y = ease(s.y, ty, sr);
    });

    // People.
    const f = dt * 60;
    const damp = 0.76 ** f;
    const P = this.pointer;
    const push = P.on && !snap;
    const held = this.hover?.kind === "person" ? this.people[this.hover.i] : null;
    const tmp = this.tmp;
    const maxV = 15;
    for (const p of this.people) {
      const useCh = !snap && now < this.chAt + p.delay * STAGGER ? this.prevCh : ch;
      this.target(p, useCh, this.t, tmp);
      if (snap) {
        p.x = tmp.x;
        p.y = tmp.y;
        p.vx = 0;
        p.vy = 0;
        continue;
      }
      const k = 0.03 * p.k;
      p.vx = (p.vx + (tmp.x - p.x) * k * f) * damp;
      p.vy = (p.vy + (tmp.y - p.y) * k * f) * damp;
      if (push && p !== held) {
        const dx = p.x - P.x;
        const dy = p.y - P.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 8100 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const fo = (1 - d / 90) ** 2 * 0.4 * f;
          p.vx += (dx / d) * fo;
          p.vy += (dy / d) * fo;
        }
      }
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > maxV) {
        p.vx *= maxV / speed;
        p.vy *= maxV / speed;
      }
      p.x += p.vx * f;
      p.y += p.vy * f;
    }

    // Wall pieces.
    if (this.frags.length) {
      for (const fr of this.frags) {
        fr.x += fr.vx * dt;
        fr.y += fr.vy * dt;
        fr.vx *= 0.985 ** f;
        fr.vy *= 0.985 ** f;
        fr.a += fr.va * dt;
        fr.life -= dt;
      }
      this.frags = this.frags.filter((fr) => fr.life > 0);
    }

    this.findHover();
  }

  private home(p: Person, t: number, out: V) {
    out.x = p.hx * this.W + Math.sin(t * 0.09 * p.k + p.ph) * 22 + Math.sin(t * 0.031 + p.ph2) * 12;
    out.y = p.hy * this.H + Math.cos(t * 0.075 * p.k + p.ph2) * 18;
  }

  private target(p: Person, ch: number, t: number, out: V) {
    const L = this.L;
    if (!L) return;
    if (ch === 0) {
      this.home(p, t, out);
      return;
    }
    if (ch === 1) {
      if (p.g >= 0) {
        // Cramped: a nervous jitter in place.
        out.x = p.sx + Math.sin(t * 7 + p.ph) * 0.35;
        out.y = p.sy + Math.cos(t * 6 + p.ph2) * 0.35;
        return;
      }
      this.home(p, t, out);
      for (const gd of L.gardens) {
        const r = gd.rect;
        const m = 22;
        const top = r.y - m - 22;
        const bottom = r.y + r.h + m;
        if (out.x > r.x - m && out.x < r.x + r.w + m && out.y > top && out.y < bottom) {
          const dl = out.x - (r.x - m);
          const dr = r.x + r.w + m - out.x;
          const dt = out.y - top;
          const db = bottom - out.y;
          const mn = Math.min(dl, dr, dt, db);
          if (mn === dl) out.x = r.x - m;
          else if (mn === dr) out.x = r.x + r.w + m;
          else if (mn === dt) out.y = top;
          else out.y = bottom;
        }
      }
      return;
    }
    const gIndex = ch === 5 ? p.g5 : p.g;
    if (gIndex < 0) {
      this.home(p, t, out);
      return;
    }
    const g = this.groups[gIndex];
    const gi = ch === 5 ? p.gi5 : p.gi;
    const n = ch === 5 ? g.n5 : g.n;
    const R = ch === 5 ? g.R5 : g.R;
    const rn = Math.sqrt((gi + 1.7) / (n + 1.7));
    const base = gi * GOLDEN + g.spin;
    // Inner members circle faster than outer ones, like a small galaxy.
    const th = base + t * 0.05 * (1.35 - rn);
    const deform =
      1 + 0.12 * Math.sin(3 * base + g.seed) + 0.06 * Math.sin(5 * base + g.seed * 1.7);
    const breathe = 1 + 0.025 * Math.sin(t * 0.9 + gi);
    const rr = rn * R * g.s * deform * breathe;
    out.x = g.x + Math.cos(th) * rr;
    out.y = g.y + Math.sin(th) * rr;
  }

  private shatter() {
    const L = this.L;
    if (!L) return;
    const r = rng(Math.floor(performance.now()));
    for (const gd of L.gardens) {
      const { x, y, w, h } = gd.rect;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const edges: [number, number, number, number][] = [
        [x, y, x + w, y],
        [x + w, y, x + w, y + h],
        [x + w, y + h, x, y + h],
        [x, y + h, x, y],
      ];
      for (const [x1, y1, x2, y2] of edges) {
        const len = Math.hypot(x2 - x1, y2 - y1);
        const n = Math.max(2, Math.floor(len / 9));
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n;
          const px = lerp(x1, x2, u);
          const py = lerp(y1, y2, u);
          const dx = px - cx;
          const dy = py - cy;
          const d = Math.hypot(dx, dy) || 1;
          const sp = 50 + r() * 170;
          const max = 0.9 + r() * 1.1;
          this.frags.push({
            x: px,
            y: py,
            vx: (dx / d) * sp + (r() - 0.5) * 60,
            vy: (dy / d) * sp + (r() - 0.5) * 60,
            a: Math.atan2(y2 - y1, x2 - x1),
            va: (r() - 0.5) * 8,
            len: (len / n) * (0.6 + r() * 0.5),
            life: max,
            max,
          });
        }
      }
    }
  }

  // ------------------------------------------------------------------ hover

  private hitGroup(x: number, y: number) {
    if (this.v.free < 0.5) return -1;
    let best = -1;
    let bd = 22 * 22;
    this.groups.forEach((g, i) => {
      if (g.fresh && this.ch !== 5) return;
      if (g.dim < 0.2) return;
      const d = (g.x - x) ** 2 + (g.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  }

  // Whether the last chapter is the plain diagram, where the groups and Your
  // app lead to the ways in.
  private plain() {
    return this.ch === 5 && this.v.net > 0.5 && !!this.L && !this.L.hubs.length;
  }

  // The app for app makers: the one that isn't built yet.
  private yourApp() {
    return this.sats.findIndex((s) => s.def.late);
  }

  private yourAppR() {
    return this.L?.mobile ? 15 : 22;
  }

  private mineR(mobile: boolean) {
    return mobile ? 22 : 38;
  }

  // The camera on Start here: how far it's scaled, the point it's on (F, in
  // the picture) and where that point is on screen (P). Null when there's
  // nothing to zoom on.
  private cam() {
    const L = this.L;
    if (!L?.mine) return null;
    const z = this.zoom;
    // Opened, it moves to where fanLayout() put it.
    return {
      S: 1 + z * (this.askScale(L.mobile) - 1),
      F: L.mine,
      P: { x: lerp(L.mine.x, L.ask.x, z), y: lerp(L.mine.y, L.ask.y, z) },
    };
  }

  // How much bigger Start here is once it's open.
  private askScale(mobile: boolean) {
    return mobile ? 1.45 : 1.6;
  }

  private mineHit(x: number, y: number) {
    const cam = this.cam();
    if (!cam || !this.plain()) return false;
    const r = this.mineR(!!this.L?.mobile) * cam.S + 8;
    return (cam.P.x - x) ** 2 + (cam.P.y - y) ** 2 < r * r;
  }

  // Where the three ways in sit around Start here once it's open, on screen:
  // two above it, one below, sliding out from its edge as it opens.
  private paths() {
    const cam = this.cam();
    const L = this.L;
    if (!cam || !L) return [];
    const r = this.mineR(L.mobile);
    return L.ways.map((w) => {
      const d = Math.hypot(w.x, w.y) || 1;
      const R = r * cam.S + (d - r * this.askScale(L.mobile)) * this.zoom;
      return { x: cam.P.x + (w.x / d) * R, y: cam.P.y + (w.y / d) * R };
    });
  }

  private pathR() {
    return this.L?.mobile ? 16 : 24;
  }

  // Which way in a point is on: its node, or its name and address.
  private pathHit(x: number, y: number) {
    const cam = this.cam();
    const L = this.L;
    if (!cam || !L || this.zoom < 0.5) return -1;
    const r = this.pathR() + 14;
    const tall = this.pathR() + (L.mobile ? 40 : 48);
    return this.paths().findIndex((p, i) => {
      if ((p.x - x) ** 2 + (p.y - y) ** 2 < r * r) return true;
      const dy = p.y < cam.P.y ? p.y - y : y - p.y;
      return Math.abs(p.x - x) < L.wayHalf[i] + 8 && dy > 0 && dy < tall;
    });
  }

  // Which way in a point is on, as an index into HUBS, or -1.
  private doorHit(x: number, y: number) {
    if (!this.plain() || this.zoom > 0.05) return -1;
    const ai = this.yourApp();
    const s = this.sats[ai];
    const r = this.yourAppR() + 8;
    if (s && (s.x - x) ** 2 + (s.y - y) ** 2 < r * r) return 2;
    const gi = this.hitGroup(x, y);
    return gi >= 0 ? this.groups[gi].hub : -1;
  }

  // Whether a group is one the given way in is for: its own door, or for app
  // makers, the groups Your app reads.
  private forDoor(gi: number, door: number) {
    if (door === 2) return this.sats[this.yourApp()]?.def.links.includes(gi) ?? false;
    return this.groups[gi].hub === door;
  }

  private findHover() {
    const P = this.pointer;
    this.door = P.on ? this.doorHit(P.x, P.y) : -1;
    this.pathHover = P.on ? this.pathHit(P.x, P.y) : -1;
    this.mineHover = P.on && this.mineHit(P.x, P.y);
    // With Start here open, the rest of the picture is in the background.
    if (!P.on || this.zoom > 0.05 || this.mineHover) {
      this.hover = null;
      return;
    }
    let hover: Hover | null = null;
    const gi = this.hitGroup(P.x, P.y);
    if (gi >= 0) hover = { kind: "group", i: gi };
    if (!hover && (this.v.apps > 0.5 || this.v.net > 0.5)) {
      this.sats.forEach((s, i) => {
        if (s.arr > 0.5 && (s.x - P.x) ** 2 + (s.y - P.y) ** 2 < 20 * 20)
          hover = { kind: "app", i };
      });
    }
    if (!hover) {
      let best = -1;
      let bd = 18 * 18;
      this.people.forEach((p, i) => {
        if (p.alpha < 0.3) return;
        const d = (p.x - P.x) ** 2 + (p.y - P.y) ** 2;
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best >= 0) hover = { kind: "person", i: best };
    }
    this.hover = hover;
    const clickable = hover?.kind === "group" && (this.ch === 2 || this.ch === 5);
    this.canvas.style.cursor = clickable ? "pointer" : "";
  }

  // ------------------------------------------------------------------- draw

  // A box's product tab: its name, then a lock. Sets the tab's font.
  private tabWidth(name: string, mobile: boolean) {
    const c = this.ctx;
    c.font = `500 11px ${this.opts.sans}`;
    c.letterSpacing = "0px";
    return c.measureText(name).width + (mobile ? 26 : 30);
  }

  // One typeface throughout. Notes (small) are a size up from the number
  // asked for, so they stay legible in sentence case.
  private font(size: number, small: boolean, weight = 400) {
    const base = small ? size + 1 : size;
    // Phones get slightly larger labels; the figure is small there.
    const px = this.L?.mobile ? Math.round(base * 1.1 * 2) / 2 : base;
    this.ctx.font = `${weight} ${px}px ${this.opts.sans}`;
    this.ctx.letterSpacing = "0px";
  }

  private bg() {
    return mix(PAPER, INDOOR, clamp(this.v.box));
  }

  private label(text: string, x: number, y: number, color: string, halo: string) {
    const c = this.ctx;
    c.lineWidth = 4;
    c.lineJoin = "round";
    c.strokeStyle = halo;
    c.strokeText(text, x, y);
    c.fillStyle = color;
    c.fillText(text, x, y);
  }

  private quietAt(x: number, y: number) {
    const q = this.quiet;
    if (!q || this.v.friends < 0.01) return 1;
    const m = 14;
    if (x < q.x - m || x > q.x + q.w + m || y < q.y - m || y > q.y + q.h + m) return 1;
    return lerp(1, 0.1, this.v.friends);
  }

  private draw(now: number) {
    const L = this.L;
    if (!L) return;
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    c.globalAlpha = 1;
    const v = this.v;

    // Zoomed in on Start here, the whole picture is drawn through the camera.
    const cam = this.cam();
    const zoomed = !!cam && this.zoom > 0.001;
    if (cam && zoomed) {
      c.save();
      c.translate(cam.P.x, cam.P.y);
      c.scale(cam.S, cam.S);
      c.translate(-cam.F.x, -cam.F.y);
    }
    this.drawMarks();
    if (v.zones > 0.01) this.drawZones();
    if (v.net > 0.01) this.drawNet();
    if (v.apps * (1 - v.net) > 0.01) this.drawOrbits();
    if (v.friends > 0.01) this.drawFriends();
    if (v.free > 0.01) this.drawSpokes();
    if (v.walls > 0.01) this.drawWalls();
    this.drawPeople();
    if (v.free > 0.01) this.drawCores();
    if (v.apps > 0.01) this.drawSats();
    if (v.net > 0.01 && this.L?.hubs.length) this.drawHubs();
    if (this.frags.length) this.drawFrags();
    this.drawCallouts(now);
    this.drawHover();
    c.globalAlpha = 1;
    if (zoomed) {
      c.restore();
      // The rest of the picture steps back behind a veil.
      c.globalAlpha = 0.97 * this.zoom;
      c.fillStyle = this.bg();
      c.fillRect(0, 0, this.W, this.H);
      c.globalAlpha = 1;
    }
    if (v.net > 0.01 && cam) this.drawMine();
    if (zoomed) this.drawPaths();
    c.globalAlpha = 1;
  }

  // Start here: an empty spot, bigger than the groups, with an arrow in it.
  // It isn't a group; it's where a visitor finds their way in.
  private drawMine() {
    const c = this.ctx;
    const cam = this.cam();
    const L = this.L;
    if (!cam || !L) return;
    const a = this.v.net;
    const z = this.zoom;
    const t = this.t;
    const { x, y } = cam.P;
    const r = this.mineR(L.mobile) * cam.S;
    const hot = this.mineHover || z > 0.5;
    const halo = this.bg();
    for (let k = 0; k < 2; k++) {
      const u = (t * 0.25 + k * 0.5) % 1;
      c.globalAlpha = a * (1 - u) * (hot ? 0.5 : 0.3) * (1 - z);
      c.strokeStyle = INK;
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, y, r + 3 + u * r * 0.7, 0, TAU);
      c.stroke();
    }
    c.globalAlpha = a;
    c.fillStyle = hot ? "#ffffff" : PAPER;
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.setLineDash([4, 4]);
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    c.stroke();
    c.setLineDash([]);
    const s = r * 0.34;
    c.lineWidth = 2;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(x - s, y);
    c.lineTo(x + s, y);
    c.moveTo(x + s * 0.35, y - s * 0.62);
    c.lineTo(x + s, y);
    c.lineTo(x + s * 0.35, y + s * 0.62);
    c.stroke();
    c.lineCap = "butt";
    c.lineJoin = "miter";
    c.textAlign = "center";
    c.textBaseline = "top";
    this.font(L.mobile ? 11 : 13, false, 600);
    this.label(START.label, x, y + r + 8, INK, halo);
    // On phones there's only room for the name until it opens.
    if (L.mobile && z < 0.5) return;
    this.font(L.mobile ? 9 : 10.5, true);
    const sub = z > 0.5 ? START.prompt : START.sub;
    this.label(sub, x, y + r + (L.mobile ? 22 : 26), INK_2, halo);
  }

  // Once Start here is open: the three ways in around it, each its page.
  private drawPaths() {
    const c = this.ctx;
    const cam = this.cam();
    const L = this.L;
    if (!cam || !L) return;
    const z = smooth(0.25, 1, this.zoom);
    if (z < 0.01) return;
    const t = this.t;
    const halo = this.bg();
    const rMine = this.mineR(L.mobile) * cam.S;
    this.paths().forEach((p, i) => {
      const h = HUBS[i];
      const col = ACCENT[h.accent];
      const hot = this.pathHover === i;
      const R = this.pathR() * (hot ? 1.15 : 1);
      // A dotted line out from Start here. The one that goes straight down
      // starts under Start here's name, not through it.
      const dx = p.x - cam.P.x;
      const dy = p.y - cam.P.y;
      const d = Math.hypot(dx, dy) || 1;
      const under = dy > 0 && Math.abs(dx) < rMine;
      const from = rMine + (under ? (L.mobile ? 38 : 44) : 4);
      const to = d - R - 4;
      c.strokeStyle = col;
      c.lineWidth = 1;
      if (to > from) {
        c.globalAlpha = z * (hot ? 0.9 : 0.55);
        c.setLineDash([2, 4]);
        c.beginPath();
        c.moveTo(cam.P.x + (dx / d) * from, cam.P.y + (dy / d) * from);
        c.lineTo(cam.P.x + (dx / d) * to, cam.P.y + (dy / d) * to);
        c.stroke();
        c.setLineDash([]);
      }
      // The node: a glow, a ring that keeps rippling out, and a dot.
      const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 2.2);
      gr.addColorStop(0, `${col}55`);
      gr.addColorStop(1, `${col}00`);
      c.globalAlpha = z;
      c.fillStyle = gr;
      c.beginPath();
      c.arc(p.x, p.y, R * 2.2, 0, TAU);
      c.fill();
      const u = (t * 0.35 + i * 0.3) % 1;
      c.globalAlpha = z * (1 - u) * 0.7;
      c.strokeStyle = col;
      c.beginPath();
      c.arc(p.x, p.y, R * (0.6 + u * 0.9), 0, TAU);
      c.stroke();
      c.globalAlpha = z;
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(p.x, p.y, R * 0.55, 0, TAU);
      c.fill();
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = col;
      c.beginPath();
      c.arc(p.x, p.y, R * (hot ? 0.32 : 0.26), 0, TAU);
      c.fill();
      // Its name and address, on the far side from Start here.
      const above = p.y < cam.P.y;
      c.textAlign = "center";
      c.textBaseline = above ? "bottom" : "top";
      const ty = above ? p.y - R - 6 : p.y + R + 6;
      const big = L.mobile ? 12 : 15;
      const small = L.mobile ? 9 : 10.5;
      if (above) {
        this.font(small, true);
        this.label(h.path, p.x, ty, INK_2, halo);
        this.font(big, false, 600);
        this.label(h.intent, p.x, ty - (L.mobile ? 13 : 16), INK, halo);
      } else {
        this.font(big, false, 600);
        this.label(h.intent, p.x, ty, INK, halo);
        this.font(small, true);
        this.label(h.path, p.x, ty + (L.mobile ? 15 : 19), INK_2, halo);
      }
    });
  }

  private drawMarks() {
    const c = this.ctx;
    const step = this.L?.mobile ? 72 : 96;
    c.globalAlpha = 0.13;
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    for (let x = step / 2; x < this.W; x += step) {
      for (let y = step / 2; y < this.H; y += step) {
        const px = Math.round(x) + 0.5;
        const py = Math.round(y) + 0.5;
        c.moveTo(px - 3, py);
        c.lineTo(px + 3, py);
        c.moveTo(px, py - 3);
        c.lineTo(px, py + 3);
      }
    }
    c.stroke();
  }

  private drawFriends() {
    const c = this.ctx;
    c.strokeStyle = INK;
    c.lineWidth = 1;
    const max = this.L?.mobile ? 80 : 120;
    // Two passes: lines in the clear, then the few under the headline.
    for (let pass = 0; pass < 2; pass++) {
      const clear = this.L?.mobile ? 0.11 : 0.17;
      c.globalAlpha = (pass === 0 ? clear : 0.03) * this.v.friends;
      c.beginPath();
      for (const p of this.people) {
        if (p.friend < 0) continue;
        const q = this.people[p.friend];
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d > max) continue;
        const quiet = this.quietAt((p.x + q.x) / 2, (p.y + q.y) / 2) < 1;
        if (quiet !== (pass === 1)) continue;
        c.moveTo(p.x, p.y);
        c.lineTo(q.x, q.y);
      }
      c.stroke();
    }
  }

  private drawSpokes() {
    const c = this.ctx;
    const v = this.v;
    const list = this.ch === 5 ? this.members5 : this.members;
    c.lineWidth = 1;
    this.groups.forEach((g, gi) => {
      let a = v.free * g.dim * 0.2;
      if (g.fresh) a *= v.net;
      if (this.focus === gi) a = Math.min(0.6, a * 2.4);
      if (a < 0.01) return;
      c.globalAlpha = a;
      c.strokeStyle = g.color;
      c.beginPath();
      for (const pi of list[gi]) {
        const p = this.people[pi];
        c.moveTo(g.x, g.y);
        c.lineTo(p.x, p.y);
      }
      c.stroke();
    });
  }

  private drawPeople() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const v = this.v;
    const ch = this.ch;
    const box = clamp(v.box);
    const buckets = this.buckets;
    for (const b of buckets) b.length = 0;
    const accents: Accent[] = ["sky", "field", "coral", "gold"];
    const fadeCol = !L.mobile;
    const people = this.people;
    for (let i = 0; i < people.length; i++) {
      const p = people[i];
      const gIndex = ch === 5 ? p.g5 : p.g;
      const g = gIndex >= 0 ? this.groups[gIndex] : null;
      let a = 1;
      if (g && ch >= 2) a = g.dim;
      else if (!g && ch >= 1) a = 0.4;
      if (fadeCol) a *= 0.14 + 0.86 * smooth(L.colRight - 30, L.colRight + 70, p.x);
      a *= this.quietAt(p.x, p.y);
      // Hit-testing uses how visible the person is, as a dot or a square.
      p.alpha = a;
      if (p.g >= 0 && ch !== 5) a *= 1 - box;
      const role = ch === 5 ? p.role5 : p.role;
      const ci = g && ch >= 2 && role > 0 ? 2 + accents.indexOf(g.accent) : 0;
      const ab = Math.round(clamp(a) * 10);
      if (ab > 0) buckets[ci * 11 + ab].push(i);
    }
    const colors = [INK, GREY, ACCENT.sky, ACCENT.field, ACCENT.coral, ACCENT.gold];
    const r0 = L.dot;
    const sizeMix = v.friends;
    for (let b = 0; b < buckets.length; b++) {
      const list = buckets[b];
      if (!list.length) continue;
      c.fillStyle = colors[Math.floor(b / 11)];
      c.globalAlpha = (b % 11) / 10;
      c.beginPath();
      for (const i of list) {
        const p = people[i];
        const role = ch === 5 ? p.role5 : p.role;
        const k = role === 2 ? 1.6 : role === 1 ? 1.25 : lerp(1, p.size, sizeMix);
        const r = r0 * k;
        c.moveTo(p.x + r, p.y);
        c.arc(p.x, p.y, r, 0, TAU);
      }
      c.fill();
    }
    // Indoors: everyone is a square in a grid, grey but for the book club,
    // the group the story follows.
    if (box > 0.01 && ch !== 5) {
      c.globalAlpha = box;
      const sq = L.sb * 0.66;
      for (const ink of [false, true]) {
        c.fillStyle = ink ? INK : GREY;
        c.beginPath();
        for (const p of people) {
          if (p.g < 0 || (p.g === 0) !== ink) continue;
          c.rect(p.x - sq / 2, p.y - sq / 2, sq, sq);
        }
        c.fill();
      }
    }
  }

  private drawWalls() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const w = clamp(this.v.walls);
    const halo = this.bg();
    for (const gd of L.gardens) {
      const { x, y, w: bw, h } = gd.rect;
      const rw = Math.round(bw);
      const rh = Math.round(h);
      const per = 2 * (rw + rh);
      c.globalAlpha = clamp(w * 1.4);
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      // The wall draws itself around the box from the top-left corner and
      // closes there well before the walls finish easing in, rather than
      // creeping shut over the last few pixels. Once it's up, it's a plain
      // closed outline, so that corner joins cleanly with no seam.
      const drawn = smooth(0, 0.9, w);
      c.setLineDash(drawn >= 1 ? [] : [per * drawn, per]);
      c.beginPath();
      c.rect(Math.round(x) + 0.5, Math.round(y) + 0.5, rw, rh);
      c.stroke();
      c.setLineDash([]);
      // Compartments.
      c.globalAlpha = 0.35 * w;
      c.lineWidth = 1;
      c.setLineDash([2, 3]);
      c.beginPath();
      for (const g of this.groups) {
        const cp = g.comp;
        if (!cp || cp.x < x || cp.x > x + bw || cp.y < y || cp.y > y + h) continue;
        const m = L.sb * 0.45;
        c.rect(
          Math.round(cp.x - m) + 0.5,
          Math.round(cp.y - m) + 0.5,
          Math.round(cp.w + m * 2),
          Math.round(cp.h + m * 2),
        );
      }
      c.stroke();
      c.setLineDash([]);
      // Product tab.
      c.globalAlpha = clamp(w * 1.6 - 0.4);
      const name = gd.name;
      const tw = this.tabWidth(gd.name, L.mobile);
      const th = 18;
      c.fillStyle = INK;
      c.fillRect(Math.round(x), Math.round(y - th), Math.round(tw), th);
      c.fillStyle = PAPER;
      c.textBaseline = "middle";
      c.textAlign = "left";
      c.fillText(name, Math.round(x) + (L.mobile ? 7 : 8), Math.round(y - th / 2) + 0.5);
      // A small lock.
      const lx = Math.round(x + tw - (L.mobile ? 12 : 13));
      const ly = Math.round(y - th / 2);
      c.strokeStyle = PAPER;
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(lx + 3, ly - 1, 2.4, Math.PI, 0);
      c.stroke();
      c.fillRect(lx, ly - 1, 6, 5);
      // Caption.
      this.font(L.mobile ? 9 : 10, true);
      c.textBaseline = "top";
      const cap = L.mobile ? "No export" : `${gd.owner} · No export`;
      this.label(cap, Math.round(x), Math.round(y + h + 8), INK_2, halo);
    }
  }

  private drawFrags() {
    const c = this.ctx;
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    for (const f of this.frags) {
      const t = f.life / f.max;
      c.globalAlpha = t * t;
      const dx = (Math.cos(f.a) * f.len) / 2;
      const dy = (Math.sin(f.a) * f.len) / 2;
      c.beginPath();
      c.moveTo(f.x - dx, f.y - dy);
      c.lineTo(f.x + dx, f.y + dy);
      c.stroke();
    }
  }

  // Half the height of the widest orbit, to hang a title above it.
  private orbitTop() {
    let top = 0;
    for (const s of this.sats) {
      if (s.def.late || s.arr < 0.3) continue;
      const hh = Math.hypot(s.ra * Math.sin(s.tilt), s.rb * Math.cos(s.tilt));
      top = Math.max(top, hh);
    }
    return top;
  }

  private drawCores() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const v = this.v;
    const ch = this.ch;
    const halo = this.bg();
    this.groups.forEach((g, i) => {
      let a = v.free * g.dim;
      if (g.fresh) a *= v.net;
      if (a < 0.02) return;
      const R = (ch === 5 ? g.R5 : g.R) * g.s;
      const gr = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, 26);
      gr.addColorStop(0, `${g.color}55`);
      gr.addColorStop(1, `${g.color}00`);
      c.globalAlpha = a;
      c.fillStyle = gr;
      c.beginPath();
      c.arc(g.x, g.y, 26, 0, TAU);
      c.fill();
      c.strokeStyle = g.color;
      c.lineWidth = 1;
      c.beginPath();
      c.arc(g.x, g.y, 9, 0, TAU);
      c.stroke();
      c.fillStyle = g.color;
      c.beginPath();
      c.arc(g.x, g.y, 4.5, 0, TAU);
      c.fill();
      c.fillStyle = PAPER;
      c.beginPath();
      c.arc(g.x, g.y, 1.4, 0, TAU);
      c.fill();
      if (this.focus === i) {
        c.strokeStyle = INK;
        c.setLineDash([2, 3]);
        c.beginPath();
        c.arc(g.x, g.y, R + 12, 0, TAU);
        c.stroke();
        c.setLineDash([]);
      }
      const la = g.lab * a;
      if (la < 0.02) return;
      c.globalAlpha = la;
      if (i === 0 && (ch === 3 || ch === 4)) {
        this.drawTitle(g, R);
        return;
      }
      c.textAlign = "center";
      c.textBaseline = "top";
      const small = ch === 5 || L.mobile;
      const y = g.y + R + (small ? 8 : 12);
      this.font(small ? 11 : 12.5, false, 500);
      this.label(small ? g.short : g.name, g.x, y, INK, halo);
      if (!small || this.focus === i) {
        this.font(10, true);
        this.label(g.fresh ? "New group" : `${g.members} members`, g.x, y + 17, INK_2, halo);
      }
    });
  }

  // Indoors, the book club's name hangs off its compartment the way it hangs
  // over the group later: above the box on wide screens, and beside it on
  // phones, where the header leaves no room above.
  private drawIndoorTitle(alpha: number) {
    const L = this.L;
    const cp = this.groups[0].comp;
    if (!L || !cp || alpha < 0.02) return;
    const c = this.ctx;
    const halo = this.bg();
    const box = L.gardens[0].rect;
    const g = this.groups[0];
    const m = L.sb * 0.45;
    let dx: number;
    let dy: number;
    c.globalAlpha = alpha;
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    if (L.mobile) {
      const y = Math.round(cp.y + cp.h * 0.3) + 0.5;
      dx = Math.round(box.x + box.w + 14) + 0.5;
      dy = y;
      c.moveTo(cp.x + cp.w + m, y);
      c.lineTo(dx, y);
    } else {
      dx = Math.round(cp.x + cp.w / 2) + 0.5;
      dy = box.y - 26;
      c.moveTo(dx, cp.y - m);
      c.lineTo(dx, dy);
    }
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(dx, dy, 2, 0, TAU);
    c.fill();
    c.textBaseline = "alphabetic";
    const sub = `${g.members} members`;
    if (L.mobile) {
      c.textAlign = "left";
      this.font(12.5, false, 500);
      this.label(g.name, dx + 7, dy + 4, INK, halo);
      this.font(10, true);
      this.label(sub, dx + 7, dy + 18, INK_2, halo);
    } else {
      c.textAlign = "center";
      this.font(14, false, 500);
      this.label(g.name, dx, dy - 22, INK, halo);
      this.font(10, true);
      this.label(sub, dx, dy - 8, INK_2, halo);
    }
  }

  // The featured group's title, hung above its orbits on a leader line.
  private drawTitle(g: Group, R: number) {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const halo = this.bg();
    const top = Math.max(this.orbitTop(), R + 20);
    const ty = Math.max(L.mobile ? 80 : 96, g.y - top - 40);
    const tr = this.v.travel;
    let sub = `${g.members} members · one account`;
    if (this.ch === 4) {
      if (tr < 0.04) sub = `${g.members} members · on host A`;
      else if (tr < 0.96) sub = "moving · same account";
      else sub = `${g.members} of ${g.members} members · on host B`;
    }
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(g.x + 0.5, g.y - R - 6);
    c.lineTo(g.x + 0.5, ty + 22);
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(g.x + 0.5, ty + 22, 2, 0, TAU);
    c.fill();
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    this.font(L.mobile ? 12.5 : 14, false, 500);
    this.label(g.name, g.x, ty, INK, halo);
    this.font(10, true);
    this.label(sentence(sub), g.x, ty + 14, INK_2, halo);
  }

  private drawOrbits() {
    const c = this.ctx;
    const g = this.groups[0];
    const a = this.v.apps * (1 - this.v.net);
    c.lineWidth = 1;
    c.strokeStyle = INK;
    this.sats.forEach((s, i) => {
      if (s.def.late) return;
      c.globalAlpha = 0.16 * a * s.arr;
      c.setLineDash(i % 2 ? [2, 4] : []);
      c.beginPath();
      c.ellipse(g.x, g.y, s.ra, s.rb, s.tilt, 0, TAU);
      c.stroke();
    });
    c.setLineDash([]);
  }

  private drawSats() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const v = this.v;
    const g = this.groups[0];
    const orbitA = v.apps * (1 - v.net);
    const t = this.t;
    const halo = this.bg();
    if (orbitA > 0.01) {
      this.sats.forEach((s, i) => {
        if (s.def.late || s.arr < 0.02) return;
        const a = orbitA * s.arr;
        c.globalAlpha = 0.5 * a;
        c.strokeStyle = g.color;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(g.x, g.y);
        c.lineTo(s.x, s.y);
        c.stroke();
        c.globalAlpha = a;
        c.fillStyle = g.color;
        c.beginPath();
        for (let k = 0; k < 2; k++) {
          let u = (t * 0.42 + i * 0.23 + k * 0.5) % 1;
          if (k === 1) u = 1 - u;
          const px = lerp(g.x, s.x, u);
          const py = lerp(g.y, s.y, u);
          c.moveTo(px + 2.2, py);
          c.arc(px, py, 2.2, 0, TAU);
        }
        c.fill();
      });
    }
    const small = v.net > 0.5;
    const r = (L.mobile ? 11 : 15) * (small ? 0.85 : 1);
    const showLabel = !(L.mobile && (small || this.ch === 4));
    // In the plain diagram, Your app is the way in for app makers: bigger,
    // in their blue, with a slow pulse around it.
    const row = this.ch === 5 && !L.hubs.length;
    for (const s of this.sats) {
      const a = s.arr * (s.def.late ? v.net : 1) * v.apps;
      if (a < 0.02) continue;
      const own = row && s.def.late;
      const rr = own ? this.yourAppR() : r;
      const hot = own && this.door === 2;
      if (own) {
        for (let k = 0; k < 2; k++) {
          const u = (t * 0.3 + k * 0.5) % 1;
          c.globalAlpha = a * (1 - u) * (hot ? 0.7 : 0.4);
          c.strokeStyle = ACCENT.sky;
          c.lineWidth = 1;
          c.beginPath();
          c.arc(s.x, s.y, rr + 2 + u * rr * 0.9, 0, TAU);
          c.stroke();
        }
      }
      c.globalAlpha = a;
      c.fillStyle = hot ? "#e8efff" : PAPER;
      c.strokeStyle = own ? ACCENT.sky : INK;
      c.lineWidth = own ? 1.5 : 1;
      if (s.def.late) c.setLineDash(own ? [3, 3] : [2, 2.5]);
      c.beginPath();
      c.arc(s.x, s.y, rr, 0, TAU);
      c.fill();
      c.stroke();
      c.setLineDash([]);
      glyph(c, s.def.glyph, s.x, s.y, rr);
      if (!showLabel && !own) continue;
      this.font(L.mobile ? 9 : 10, true);
      // In the row of apps, each name goes under its app, clear of the next.
      if (row) {
        c.textAlign = "center";
        c.textBaseline = "top";
        if (own) {
          this.font(L.mobile ? 10 : 11.5, false, 600);
          this.label(s.def.name, s.x, s.y + rr + 7, INK, halo);
          this.font(L.mobile ? 9 : 10, true);
          this.label("Build with it", s.x, s.y + rr + (L.mobile ? 20 : 22), ACCENT.sky, halo);
        } else {
          this.label(s.def.name, s.x, s.y + rr + 6, INK, halo);
        }
        continue;
      }
      c.textBaseline = "middle";
      const right = s.x < this.W - 130;
      c.textAlign = right ? "left" : "right";
      this.label(s.def.name, s.x + (right ? r + 6 : -r - 6), s.y + 0.5, INK, halo);
    }
  }

  private drawZones() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const a = this.v.zones;
    const { A, B, zoneR } = L;
    const halo = this.bg();
    const zones: [V, string, string, string][] = [
      [A, "Host A", "host-a.example", ACCENT.sky],
      [B, "Host B", "host-b.example", ACCENT.field],
    ];
    for (const [p, name, host, col] of zones) {
      c.globalAlpha = a * 0.09;
      c.fillStyle = col;
      c.beginPath();
      c.arc(p.x, p.y, zoneR, 0, TAU);
      c.fill();
      c.globalAlpha = a * 0.55;
      c.strokeStyle = INK;
      c.lineWidth = 1;
      c.setLineDash([3, 4]);
      c.beginPath();
      c.arc(p.x, p.y, zoneR, 0, TAU);
      c.stroke();
      c.setLineDash([]);
      // Tag at the lower left of the zone. On phones the group's caption ends
      // up beside host A's tag once it has moved, so that tag fades out as the
      // group arrives at host B.
      const ang = 2.36;
      const tx = p.x + Math.cos(ang) * zoneR;
      const ty = p.y + Math.sin(ang) * zoneR;
      const leaving = L.mobile && p === A ? 1 - smooth(0.6, 0.95, this.v.travel) : 1;
      c.globalAlpha = a * leaving;
      c.fillStyle = INK;
      c.beginPath();
      c.arc(tx, ty, 2.5, 0, TAU);
      c.fill();
      c.strokeStyle = INK;
      c.beginPath();
      c.moveTo(tx - 3, ty + 3);
      c.lineTo(tx - 12, ty + 12);
      c.lineTo(tx - 20, ty + 12);
      c.stroke();
      c.textAlign = "right";
      c.textBaseline = "alphabetic";
      this.font(11, true);
      this.label(name, tx - 24, ty + 10, INK, halo);
      this.font(10, true);
      this.label(host, tx - 24, ty + 24, INK_2, halo);
    }
    // The route, as a dotted curve, and the part already travelled.
    const pt = this.tmp;
    const len = Math.hypot(B.x - A.x, B.y - A.y) * 1.1;
    const n = Math.max(12, Math.round(len / 9));
    c.globalAlpha = a * 0.5;
    c.fillStyle = INK;
    c.beginPath();
    for (let i = 1; i < n; i++) {
      this.travelPoint(i / n, pt);
      c.moveTo(pt.x + 1, pt.y);
      c.arc(pt.x, pt.y, 1, 0, TAU);
    }
    c.fill();
    const done = this.v.travel;
    if (done > 0.01) {
      c.globalAlpha = a * 0.9;
      c.strokeStyle = this.groups[0].color;
      c.lineWidth = 1.5;
      c.beginPath();
      const m = Math.max(2, Math.round(n * done));
      for (let i = 0; i <= m; i++) {
        this.travelPoint((i / m) * done, pt);
        if (i === 0) c.moveTo(pt.x, pt.y);
        else c.lineTo(pt.x, pt.y);
      }
      c.stroke();
    }
  }

  private drawNet() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const a = this.v.net;
    const t = this.t;
    c.lineWidth = 1;
    // Each door's dotted lines to its groups, when there are doors.
    HUBS.forEach((h, hi) => {
      const hp = L.hubs[hi];
      if (!hp) return;
      c.strokeStyle = ACCENT[h.accent];
      c.globalAlpha = a * (this.hubHover === hi ? 0.95 : L.mobile ? 0.3 : 0.45);
      c.setLineDash([2, 4]);
      c.beginPath();
      for (const g of this.groups) {
        if (g.hub !== hi) continue;
        c.moveTo(hp.x, hp.y);
        c.lineTo(g.x, g.y);
      }
      if (hi === 2) {
        for (const s of this.sats) {
          c.moveTo(hp.x, hp.y);
          c.lineTo(s.x, s.y);
        }
      }
      c.stroke();
    });
    c.setLineDash([]);
    c.strokeStyle = INK;
    // With the pointer on a way in, the links of the groups it's for stay,
    // and the rest fade back.
    const door = this.ch === 5 ? this.door : -1;
    for (const lit of door >= 0 ? [false, true] : [true]) {
      c.globalAlpha = a * (L.mobile ? 0.12 : 0.24) * (lit ? 1 : 0.3);
      c.beginPath();
      for (const s of this.sats) {
        for (const gi of s.def.links) {
          const on = door < 0 || (door === 2 ? !!s.def.late : this.forDoor(gi, door));
          if (on !== lit) continue;
          const g = this.groups[gi];
          c.moveTo(s.x, s.y);
          c.lineTo(g.x, g.y);
        }
      }
      c.stroke();
    }
    this.sats.forEach((s, si) => {
      s.def.links.forEach((gi, k) => {
        const g = this.groups[gi];
        const u = (t * 0.3 + si * 0.17 + k * 0.31) % 1;
        const uu = (si + k) % 2 === 1 ? 1 - u : u;
        c.globalAlpha = a * Math.sin(u * Math.PI);
        c.fillStyle = g.color;
        c.beginPath();
        c.arc(lerp(s.x, g.x, uu), lerp(s.y, g.y, uu), 2, 0, TAU);
        c.fill();
      });
    });
  }

  private drawHubs() {
    const c = this.ctx;
    const L = this.L;
    if (!L) return;
    const a = this.v.net;
    const t = this.t;
    HUBS.forEach((h, i) => {
      const p = L.hubs[i];
      const col = ACCENT[h.accent];
      const hot = this.hubHover === i;
      const R = (L.mobile ? 34 : 52) * (hot ? 1.25 : 1);
      const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
      gr.addColorStop(0, `${col}66`);
      gr.addColorStop(0.45, `${col}22`);
      gr.addColorStop(1, `${col}00`);
      c.globalAlpha = a;
      c.fillStyle = gr;
      c.beginPath();
      c.arc(p.x, p.y, R, 0, TAU);
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = 1;
      for (let k = 0; k < 2; k++) {
        const u = (t * 0.35 + k * 0.5 + i * 0.21) % 1;
        c.globalAlpha = a * (1 - u) * 0.7;
        c.beginPath();
        c.arc(p.x, p.y, 9 + u * R * 0.85, 0, TAU);
        c.stroke();
      }
      c.globalAlpha = a;
      c.beginPath();
      c.arc(p.x, p.y, 13, 0, TAU);
      c.stroke();
      c.fillStyle = col;
      c.beginPath();
      c.arc(p.x, p.y, hot ? 7.5 : 6.5, 0, TAU);
      c.fill();
    });
  }

  // A figure note: a leader from a point to a label at (lx, ly). The label
  // sits on whichever side of the point lx is.
  private note(px: number, py: number, lx: number, ly: number, text: string, alpha: number) {
    if (alpha < 0.02) return;
    const c = this.ctx;
    const halo = this.bg();
    const dir = px >= lx ? 1 : -1;
    const ex = lx + dir * 16;
    const dx = ex - px;
    const dy = ly - py;
    const d = Math.hypot(dx, dy) || 1;
    c.globalAlpha = alpha;
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(px, py, 4.5, 0, TAU);
    c.moveTo(px + (dx / d) * 4.5, py + (dy / d) * 4.5);
    c.lineTo(ex, ly);
    c.lineTo(lx + dir * 4, ly);
    c.stroke();
    this.font(10, true);
    c.textAlign = dir === 1 ? "right" : "left";
    c.textBaseline = "middle";
    this.label(sentence(text), lx, ly + 0.5, INK, halo);
  }

  private drawCallouts(now: number) {
    const L = this.L;
    if (!L) return;
    const since = this.opts.reduced ? 1e9 : now - this.chAt;
    const a = smooth(900, 1400, since);
    const ch = this.ch;
    if (ch === 1) {
      this.drawIndoorTitle(clamp(this.v.walls * 2 - 1) * smooth(300, 900, since));
    } else if (ch === 2) {
      const g = this.groups[0];
      const R = g.R * g.s;
      const side = L.mobile ? 1 : -1;
      const lx = g.x + side * (R + 40);
      this.note(g.x, g.y, lx, g.y - R * 0.75, "group account", a);
      if (L.mobile) return;
      let adm = -1;
      let admBest = Number.NEGATIVE_INFINITY;
      let mem = -1;
      let memBest = Number.NEGATIVE_INFINITY;
      for (const pi of this.members[0]) {
        const p = this.people[pi];
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        if (p.role === 2) {
          const sc = dx * side - Math.abs(dy) * 0.5;
          if (sc > admBest) {
            admBest = sc;
            adm = pi;
          }
        } else if (p.role === 0) {
          const sc = dx * side * 0.75 + dy * 0.66;
          if (sc > memBest) {
            memBest = sc;
            mem = pi;
          }
        }
      }
      if (adm >= 0) {
        const p = this.people[adm];
        this.note(p.x, p.y, lx, g.y + R * 0.05, "admin", a);
      }
      if (mem >= 0) {
        const p = this.people[mem];
        this.note(p.x, p.y, lx, g.y + R * 0.85, "member", a);
      }
    }
  }

  private drawHover() {
    const h = this.hover;
    const L = this.L;
    if (!h || !L) return;
    const c = this.ctx;
    const halo = this.bg();
    let x = 0;
    let y = 0;
    let title = "";
    let sub = "";
    let rr = 6;
    if (h.kind === "person") {
      const p = this.people[h.i];
      x = p.x;
      y = p.y;
      const ch = this.ch;
      const gIndex = ch === 5 ? p.g5 : p.g;
      const roleName = ["member", "moderator", "admin"][ch === 5 ? p.role5 : p.role];
      if (ch === 1 && p.g >= 0) {
        title = `user_${p.uid}`;
        sub = `${GARDENS[GROUPS[p.g].garden].name} account`;
      } else if (ch >= 2 && gIndex >= 0) {
        title = p.name;
        sub = `${roleName} · ${this.groups[gIndex].short}`;
      } else {
        title = p.name;
        sub = "no group yet";
      }
    } else if (h.kind === "group" && this.plain()) {
      const g = this.groups[h.i];
      x = g.x;
      y = g.y;
      rr = 12;
      title = g.name;
      sub =
        g.hub >= 0
          ? `${HUBS[g.hub].label} · click to start here`
          : `${g.fresh ? "new group" : `${g.members} members`}`;
    } else if (h.kind === "group") {
      const g = this.groups[h.i];
      x = g.x;
      y = g.y;
      rr = 12;
      title = g.name;
      const act =
        this.ch === 2 || this.ch === 5
          ? this.focus === h.i
            ? "click to let go"
            : "click to focus"
          : "own account";
      sub = g.fresh ? `new group · ${act}` : `${g.members} members · ${act}`;
    } else {
      const s = this.sats[h.i];
      x = s.x;
      y = s.y;
      rr = 18;
      title = s.def.name;
      sub = s.def.late
        ? this.plain()
          ? "for app makers · click to start here"
          : "build one"
        : "reads the group";
      if (s.def.late && this.plain()) rr = this.yourAppR() + 6;
    }
    c.globalAlpha = 1;
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x, y, rr, 0, TAU);
    c.stroke();
    const right = x < this.W - 220;
    const ex = x + (right ? rr + 14 : -rr - 14);
    const ey = y - rr - 14;
    c.beginPath();
    c.moveTo(x + (right ? rr * 0.7 : -rr * 0.7), y - rr * 0.7);
    c.lineTo(ex, ey);
    c.lineTo(ex + (right ? 10 : -10), ey);
    c.stroke();
    c.textAlign = right ? "left" : "right";
    c.textBaseline = "alphabetic";
    const tx = ex + (right ? 15 : -15);
    this.font(13, false, 500);
    this.label(title, tx, ey + 1, INK, halo);
    this.font(10, true);
    this.label(sentence(sub), tx, ey + 15, INK_2, halo);
  }
}

function glyph(c: CanvasRenderingContext2D, kind: Glyph, x: number, y: number, r: number) {
  const u = r * 0.52;
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  c.lineWidth = 1.1 / u;
  c.strokeStyle = INK;
  c.fillStyle = INK;
  c.beginPath();
  switch (kind) {
    case "book":
      c.moveTo(0, -0.5);
      c.lineTo(0, 0.72);
      c.moveTo(0, -0.5);
      c.quadraticCurveTo(-0.45, -0.78, -0.95, -0.62);
      c.lineTo(-0.95, 0.56);
      c.quadraticCurveTo(-0.45, 0.42, 0, 0.72);
      c.moveTo(0, -0.5);
      c.quadraticCurveTo(0.45, -0.78, 0.95, -0.62);
      c.lineTo(0.95, 0.56);
      c.quadraticCurveTo(0.45, 0.42, 0, 0.72);
      c.stroke();
      break;
    case "calendar":
      c.rect(-0.8, -0.62, 1.6, 1.4);
      c.moveTo(-0.8, -0.24);
      c.lineTo(0.8, -0.24);
      c.moveTo(-0.38, -0.85);
      c.lineTo(-0.38, -0.45);
      c.moveTo(0.38, -0.85);
      c.lineTo(0.38, -0.45);
      c.stroke();
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
          c.rect(-0.5 + i * 0.4 - 0.08, 0.08 + j * 0.34 - 0.08, 0.16, 0.16);
        }
      }
      c.fill();
      break;
    case "photo":
      c.rect(-0.85, -0.62, 1.7, 1.3);
      c.moveTo(-0.85, 0.5);
      c.lineTo(-0.25, -0.05);
      c.lineTo(0.15, 0.32);
      c.lineTo(0.4, 0.1);
      c.lineTo(0.85, 0.5);
      c.stroke();
      c.beginPath();
      c.arc(0.42, -0.26, 0.15, 0, TAU);
      c.fill();
      break;
    case "chat":
      c.moveTo(-0.85, -0.6);
      c.lineTo(0.85, -0.6);
      c.lineTo(0.85, 0.36);
      c.lineTo(-0.1, 0.36);
      c.lineTo(-0.5, 0.78);
      c.lineTo(-0.5, 0.36);
      c.lineTo(-0.85, 0.36);
      c.closePath();
      c.stroke();
      break;
    case "site":
      c.rect(-0.88, -0.66, 1.76, 1.34);
      c.moveTo(-0.88, -0.3);
      c.lineTo(0.88, -0.3);
      c.moveTo(-0.6, 0.02);
      c.lineTo(0.3, 0.02);
      c.moveTo(-0.6, 0.3);
      c.lineTo(0.55, 0.3);
      c.stroke();
      break;
    case "plus":
      c.moveTo(-0.6, 0);
      c.lineTo(0.6, 0);
      c.moveTo(0, -0.6);
      c.lineTo(0, 0.6);
      c.stroke();
      break;
  }
  c.restore();
}
