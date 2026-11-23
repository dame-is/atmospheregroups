import { arcsOf, type Lobe, lobesFor, sheetsFor } from "@/components/directions/liftoff/clouds";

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
// front sheet, the back two go off toward paper white (or, for a paper white
// one, into what's behind), and the account is a hole in it, the color of
// what's behind.

type Ground = "paper" | "sky" | "field" | "signal";

const TAU = Math.PI * 2;
// How far the back two sheets are faded. Liftoff's numbers.
const FADE = [0.58, 0.3] as const;

const PAPER = "#f1eee6";
const INK = "#121211";
const SKY = "#2a5cf0";
const FIELD = "#14864a";
const SIGNAL = "#eeb111";

function mix(from: string, to: string, t: number) {
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
  const parts = [1, 3, 5].map((i) => Math.round(part(from, i) + (part(to, i) - part(from, i)) * t));
  return `rgb(${parts.join(" ")})`;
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
 * to it (the line down to an app on the makers' page).
 */
export function cloudBox(members = 58, seed = 40) {
  const { box, account } = layout(members, seed);
  return {
    aspect: box.w / box.h,
    account: { x: (account.x - box.x) / box.w, y: (account.y - box.y) / box.h },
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
  const behind = { paper: PAPER, sky: SKY, field: FIELD, signal: SIGNAL }[on];
  const body = tint ?? (on === "paper" || on === "signal" ? INK : PAPER);
  // A color goes off into paper white; white and ink go off into what's behind.
  const far = tint && tint !== PAPER ? PAPER : behind;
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
      <path d={path(o)} fill={mix(body, far, FADE[0])} />
      <g clipPath={`url(#${id})`}>
        {sheets.map((sheet, i) => (
          <path
            key={sheet.k}
            d={path(o, sheet.k, sheet.dx * width)}
            fill={i ? body : mix(body, far, FADE[1])}
          />
        ))}
      </g>
      <circle
        cx={n(account.x)}
        cy={n(account.y)}
        r={n(ring)}
        fill="none"
        stroke={behind}
        strokeWidth={0.008}
      />
      <circle
        cx={n(account.x)}
        cy={n(account.y)}
        r={n(ring * 0.51)}
        fill={tint ? behind : SIGNAL}
      />
    </svg>
  );
}
