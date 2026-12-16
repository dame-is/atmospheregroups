import { arcsOf, type Lobe, lobesFor, sheetsFor } from "@/components/landing/clouds";

// A group drawn as a static cloud: three sheets on one base (members, roles, and the account's
// ringed dot on the front one). The shape comes from clouds.ts, so the same size and seed give
// the same cloud as on the landing page.

type Ground = "paper" | "sky" | "field" | "signal";

const TAU = Math.PI * 2;
// How far the back two sheets fade toward the ground. Matches FADE in clouds.ts.
const FADE = [0.58, 0.3] as const;
// On a light ground a tinted cloud's back sheets go deeper instead of toward paper white, which
// would lose them: lightness taken off and saturation added, in HSL's 0 to 1 units.
const DEEPEN = [
  { l: 0.22, s: 0.08 },
  { l: 0.11, s: 0.04 },
] as const;

const PAPER = "#f1eee6";
const INK = "#121211";
const SIGNAL = "#eeb111";
// The page's token for each ground, which changes with the theme, falling back to the day color.
// A tile with a fixed color of its own sets --cloud-ground instead.
const GROUND: Record<Ground, string> = {
  paper: "var(--paper, #f1eee6)",
  sky: "var(--sky, #2a5cf0)",
  field: "var(--field, #127a43)",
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

// `hex` with `dl` taken off its HSL lightness and `ds` added to its saturation.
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

// The outline in units where the cloud is about two wide, centered on its middle: the arc of each
// lobe between where it crosses its neighbors. `pad` grows each lobe and lowers the base, for a
// line that rings the cloud at an even gap.
function outline(lobes: Lobe[], pad = 0) {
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
  const arcs = arcsOf(lobes.map((l) => ({ x: l.x - cx, y: -l.r * l.lift - cy, r: l.r + pad })));
  return { arcs, base: -cy + pad, hw: (x1 - x0) / 2, hh: -top / 2 };
}

type Shape = ReturnType<typeof outline>;

const n = (v: number) => Number(v.toFixed(3));

// The outline as an SVG path, shrunk by `k` toward its base and moved `dx` across, for the
// front sheets.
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

// Outline, sheets, viewBox, and the account's position and ring radius for one cloud.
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
 * The aspect of a cloud's box and where its account sits in it, as shares of width and height,
 * for a picture that lays things out around the cloud (Squad, Surf).
 */
export function cloudBox(members = 58, seed = 40) {
  const { box, account } = layout(members, seed);
  return {
    aspect: box.w / box.h,
    account: { x: (account.x - box.x) / box.w, y: (account.y - box.y) / box.h },
  };
}

/** A line round the cloud at an even gap of `pad`, in the same units as cloudArt's paths. */
export function cloudRound(members: number, seed: number, pad: number) {
  return path(outline(lobesFor(members, seed), pad));
}

/**
 * The same drawing as Cloud as plain shapes and resolved colors, for the share pictures, which
 * ImageResponse renders without the page's tokens or color mixing. `behind` is the ground color,
 * `tint` the group's color (else `ink`), and `light` marks a light ground.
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
  // rgb() as #rrggbb, which every renderer reads.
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
  /** The group's size in the landing page's dots (clouds.ts), not one per member. */
  members?: number;
  seed?: number;
  /** The ground: ink on paper and mustard (too light for paper white), paper on sky and field. */
  on?: Ground;
  /** The group's own color for the front sheet; the account is cut out of it. */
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
  // Ink on paper follows the theme; ink on mustard and paper white on a color stay fixed.
  const body = tint ?? (on === "paper" ? "var(--ink, #121211)" : on === "signal" ? INK : PAPER);
  // Untinted sheets fade into the ground. A tint fades toward paper white, except on paper by day,
  // where it goes deeper (light-dark picks per theme).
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
