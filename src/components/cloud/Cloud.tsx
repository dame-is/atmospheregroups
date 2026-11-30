import { arcsOf, type Lobe, lobesFor, sheetsFor } from "@/components/landing/clouds";

// A group, as Liftoff draws it, standing still: a cloud of three sheets of cut
// paper on one base. The back sheet is the group's members, the middle one its
// roles, and the front one, with a ringed dot on it, its account. A bigger
// group is a bigger cloud with more bumps. The shape, and where the two front
// sheets stand on it, come from Liftoff's own (clouds.ts), so the same size and
// seed give the same cloud.
//
// It's drawn by what's behind it, as in Liftoff: ink on paper and on the
// group's own mustard, which is too light for paper white, and paper on the
// sky and the field. `on` says which. A cloud can also be drawn in a group's
// own color, as Liftoff's are once they're out under the sky: `tint` is its
// front sheet, and the account is a hole in it, the color of what's behind.
// On a strong color or a dark ground its back two sheets go off toward paper
// white; on a light one, where paper white would lose them, they go deeper
// instead, so the cloud keeps its shape.
//
// What's behind it is the page's own color for that ground, which turns
// with the hour (site.css), so by night the holes and the faded sheets match
// the night's sky and field, and ink on paper turns to paper on the night
// sky. Where what's behind it is a color of its own that doesn't turn, as a
// group's tile inside a made-up app, the tile says so with --cloud-ground.

type Ground = "paper" | "sky" | "field" | "signal";

const TAU = Math.PI * 2;
// How far the back two sheets are faded. Liftoff's numbers.
const FADE = [0.58, 0.3] as const;
// On a light ground, how much deeper a color's back two sheets are, as a
// share of its lightness, and how much more saturated.
const DEEPEN = [
  { l: 0.22, s: 0.08 },
  { l: 0.11, s: 0.04 },
] as const;

const PAPER = "#f1eee6";
const INK = "#121211";
const SIGNAL = "#eeb111";
// The page's color for each ground, with its day color where a page doesn't
// set it.
const GROUND: Record<Ground, string> = {
  paper: "var(--paper, #f1eee6)",
  sky: "var(--sky, #2a5cf0)",
  field: "var(--field, #14864a)",
  signal: "var(--signal, #eeb111)",
};

const rgbOf = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const css = (c: number[]) => `rgb(${c.map(Math.round).join(" ")})`;

function mix(from: string, to: string, t: number) {
  const a = rgbOf(from);
  const b = rgbOf(to);
  return css(a.map((v, i) => v + (b[i] - v) * t));
}

// A color made deeper by `dl` of its lightness and more saturated by `ds`,
// for the back sheets of a cloud in its own color on a light ground.
function deeper(hex: string, dl: number, ds: number) {
  const [r, g, b] = rgbOf(hex).map((v) => v / 255);
  const hi = Math.max(r, g, b);
  const lo = Math.min(r, g, b);
  const l = (hi + lo) / 2;
  let h = 0;
  let s = 0;
  if (hi !== lo) {
    const d = hi - lo;
    s = l > 0.5 ? d / (2 - hi - lo) : d / (hi + lo);
    h = hi === r ? (g - b) / d + (g < b ? 6 : 0) : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  const S = Math.min(1, s + ds);
  const L = Math.max(0, l - dl);
  const f = (k0: number) => {
    const k = (k0 + h * 12) % 12;
    const a = S * Math.min(L, 1 - L);
    return 255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return css([f(0), f(8), f(4)]);
}

// The cloud's outline in units where it's about two wide, measured from its
// middle: the arc of each lobe between where it crosses its neighbors.
function outline(lobes: Lobe[]) {
  let x0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let top = 0;
  for (const l of lobes) {
    x0 = Math.min(x0, l.x - l.r);
    x1 = Math.max(x1, l.x + l.r);
    top = Math.min(top, -l.r * l.lift - l.r);
  }
  const cx = (x0 + x1) / 2;
  const cy = top / 2;
  const arcs = arcsOf(lobes.map((l) => ({ x: l.x - cx, y: -l.r * l.lift - cy, r: l.r })));
  return { arcs, base: -cy, hw: (x1 - x0) / 2, hh: -top / 2 };
}

type Shape = ReturnType<typeof outline>;

const n = (v: number) => Number(v.toFixed(3));

// The outline as an SVG path, shrunk by `k` toward its base and moved `dx`
// across, which is how the smaller sheets stand in front.
function path(o: Shape, k = 1, dx = 0) {
  const dy = o.base * (1 - k);
  const first = o.arcs[0];
  let d = `M${n(first.x * k + dx)} ${n(o.base)}`;
  for (const q of o.arcs) {
    const x = q.x * k + dx;
    const y = q.y * k + dy;
    const r = q.r * k;
    const sweep = (q.a1 <= q.a0 ? q.a1 + TAU : q.a1) - q.a0;
    d += `L${n(x + r * Math.cos(q.a0))} ${n(y + r * Math.sin(q.a0))}`;
    d += `A${n(r)} ${n(r)} 0 ${sweep > Math.PI ? 1 : 0} 1 ${n(x + r * Math.cos(q.a1))} ${n(y + r * Math.sin(q.a1))}`;
  }
  return `${d}Z`;
}

// Where everything on a cloud of this size and shape goes: its outline and
// sheets, the box it's drawn in, and its account with the ring round it.
function layout(members: number, seed: number) {
  const lobes = lobesFor(members, seed);
  const o = outline(lobes);
  const sheets = sheetsFor(lobes);
  const width = o.hw * 2;
  const front = sheets[1];
  const ring = Math.min(0.085, o.hh * front.k * 0.6);
  const pad = 0.02;
  const box = { x: -o.hw - pad, y: -o.hh - pad, w: width + 2 * pad, h: o.hh * 2 + 2 * pad };
  const account = { x: front.dx * width, y: o.hh * (1 - front.k) };
  return { o, sheets, width, ring, box, account };
}

/**
 * The shape of the box a cloud is drawn in, and where its account is in that
 * box, as shares of its width and height, for a picture that draws something
 * to it (Squad.tsx, in the landing page's part for app makers).
 */
export function cloudBox(members = 58, seed = 40) {
  const { box, account } = layout(members, seed);
  return {
    aspect: box.w / box.h,
    account: { x: (account.x - box.x) / box.w, y: (account.y - box.y) / box.h },
  };
}

/**
 * A cloud as plain shapes and colors, for a picture that can't read the
 * page's tokens or mix colors as it draws: the share pictures
 * (src/components/share/), which Next's ImageResponse renders. The same
 * drawing as Cloud below, with every color worked out here. `behind` is the
 * color it stands on. `tint` is the group's own color; without one it's drawn
 * in `ink`. `light` says the ground is a light one, like the day's paper,
 * where a color's back sheets go deeper to keep the cloud's shape.
 */
export function cloudArt({
  members = 58,
  seed = 40,
  behind,
  tint,
  ink = PAPER,
  light = false,
}: {
  members?: number;
  seed?: number;
  behind: string;
  tint?: string;
  ink?: string;
  light?: boolean;
}) {
  const { o, sheets, width, ring, box, account } = layout(members, seed);
  const colored = tint !== undefined && tint !== PAPER;
  const body = tint ?? ink;
  // As #rrggbb, which every renderer reads.
  const hex = (color: string) =>
    `#${(color.match(/[\d.]+/g) ?? [])
      .slice(0, 3)
      .map((v) => Math.round(Number(v)).toString(16).padStart(2, "0"))
      .join("")}`;
  const faded = (k: 0 | 1) => {
    if (!colored) return hex(mix(body, behind, FADE[k]));
    return hex(light ? deeper(tint, DEEPEN[k].l, DEEPEN[k].s) : mix(tint, PAPER, FADE[k]));
  };
  return {
    box,
    aspect: box.w / box.h,
    back: { d: path(o), fill: faded(0) },
    front: sheets.map((sheet, i) => ({
      d: path(o, sheet.k, sheet.dx * width),
      fill: i ? body : faded(1),
    })),
    account: { x: n(account.x), y: n(account.y) },
    ring: { r: n(ring), stroke: behind },
    dot: { r: n(ring * 0.51), fill: tint ? behind : SIGNAL },
  };
}

export function Cloud({
  members = 58,
  seed = 40,
  on = "paper",
  tint,
  id: name,
  className,
  label,
}: {
  /** How big the group is: Liftoff's dots, not one per member. */
  members?: number;
  seed?: number;
  on?: Ground;
  /** The group's own color, for a cloud drawn the way Liftoff's are in the sky. */
  tint?: string;
  /** Names its clip path, for a page that draws the same cloud more than once. */
  id?: string;
  className?: string;
  /** What the picture shows, for anyone who can't see it. Decorative if unset. */
  label?: string;
}) {
  const { o, sheets, width, ring, box, account } = layout(members, seed);
  const behind = `var(--cloud-ground, ${GROUND[on]})`;
  const colored = tint !== undefined && tint !== PAPER;
  // Ink on paper turns with the hour, as the paper does; ink on the mustard
  // and paper white on a color don't.
  const body = tint ?? (on === "paper" ? "var(--ink, #121211)" : on === "signal" ? INK : PAPER);
  // How far each of the back two sheets has gone off: white and ink into
  // what's behind; a color into paper white, or on paper, deeper by day and
  // into paper white by night, when the paper is the night sky.
  const faded = (k: 0 | 1) => {
    if (!colored)
      return `color-mix(in srgb, ${body} ${Math.round((1 - FADE[k]) * 100)}%, ${behind})`;
    const pale = mix(tint, PAPER, FADE[k]);
    return on === "paper" ? `light-dark(${deeper(tint, DEEPEN[k].l, DEEPEN[k].s)}, ${pale})` : pale;
  };
  const id = name ?? `cloud-${members}-${seed}-${on}${tint ? `-${tint.slice(1)}` : ""}`;

  return (
    <svg
      className={className}
      viewBox={`${n(box.x)} ${n(box.y)} ${n(box.w)} ${n(box.h)}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={id}>
          <path d={path(o)} />
        </clipPath>
      </defs>
      <path d={path(o)} style={{ fill: faded(0) }} />
      <g clipPath={`url(#${id})`}>
        {sheets.map((sheet, i) => (
          <path
            key={sheet.k}
            d={path(o, sheet.k, sheet.dx * width)}
            style={{ fill: i ? body : faded(1) }}
          />
        ))}
      </g>
      <circle
        cx={n(account.x)}
        cy={n(account.y)}
        r={n(ring)}
        fill="none"
        style={{ stroke: behind }}
        strokeWidth={0.008}
      />
      <circle
        cx={n(account.x)}
        cy={n(account.y)}
        r={n(ring * 0.51)}
        style={{ fill: tint ? behind : SIGNAL }}
      />
    </svg>
  );
}
