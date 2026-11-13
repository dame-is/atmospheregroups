import { type Lobe, lobesFor, upper } from "@/components/directions/liftoff/clouds";

// A group, as Liftoff draws it, standing still: a cloud of three sheets of cut
// paper on one base. The back sheet is the group's members, the middle one its
// roles, and the front one, with a ringed dot on it, its account. A bigger
// group is a bigger cloud with more bumps. The shape comes from Liftoff's own
// (clouds.ts), so the same size and seed give the same cloud.
//
// It's drawn by what's behind it, as in Liftoff: ink on paper, paper on the
// sky and the field, and on the group's own orange. `on` says which.

type Ground = "paper" | "sky" | "field" | "signal";

const TAU = Math.PI * 2;
// The two sheets in front of the back one: how big each is beside it and how
// far across it stands, as a share of the cloud's width; and how far the back
// two are faded. Liftoff's numbers.
const SHEETS = [
  { k: 0.78, dx: -0.09 },
  { k: 0.52, dx: 0.15 },
] as const;
const FADE = [0.58, 0.3] as const;

const PAPER = "#f1eee6";
const INK = "#121211";
const SKY = "#2a5cf0";
const FIELD = "#14864a";
const SIGNAL = "#f4511e";

function mix(from: string, to: string, t: number) {
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
  const parts = [1, 3, 5].map((i) => Math.round(part(from, i) + (part(to, i) - part(from, i)) * t));
  return `rgb(${parts.join(" ")})`;
}

interface Arc {
  x: number;
  y: number;
  r: number;
  a0: number;
  a1: number;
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
  const circles = lobes.map((l) => ({ x: l.x - cx, y: -l.r * l.lift - cy, r: l.r }));
  const arcs: Arc[] = [];
  let start = Math.PI / 2;
  circles.forEach((c, i) => {
    let end = Math.PI / 2;
    let next = 0;
    if (i < circles.length - 1) {
      const p = upper(c, circles[i + 1]);
      end = Math.atan2(p.y - c.y, p.x - c.x);
      next = Math.atan2(p.y - circles[i + 1].y, p.x - circles[i + 1].x);
    }
    arcs.push({ x: c.x, y: c.y, r: c.r, a0: start, a1: end });
    start = next;
  });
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

export function Cloud({
  members = 58,
  seed = 40,
  on = "paper",
  className,
  label,
}: {
  /** How big the group is: Liftoff's dots, not one per member. */
  members?: number;
  seed?: number;
  on?: Ground;
  className?: string;
  /** What the picture shows, for anyone who can't see it. Decorative if unset. */
  label?: string;
}) {
  const o = outline(lobesFor(members, seed));
  const body = on === "paper" ? INK : PAPER;
  const behind = { paper: PAPER, sky: SKY, field: FIELD, signal: SIGNAL }[on];
  const far = body === PAPER ? behind : PAPER;
  const width = o.hw * 2;
  const front = SHEETS[1];
  const ring = Math.min(0.085, o.hh * front.k * 0.6);
  const id = `cloud-${members}-${seed}-${on}`;
  const pad = 0.02;

  return (
    <svg
      className={className}
      viewBox={`${n(-o.hw - pad)} ${n(-o.hh - pad)} ${n(width + 2 * pad)} ${n(o.hh * 2 + 2 * pad)}`}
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
        {SHEETS.map((sheet, i) => (
          <path
            key={sheet.k}
            d={path(o, sheet.k, sheet.dx * width)}
            fill={i ? body : mix(body, far, FADE[1])}
          />
        ))}
      </g>
      <circle
        cx={n(front.dx * width)}
        cy={n(o.hh * (1 - front.k))}
        r={n(ring)}
        fill="none"
        stroke={behind}
        strokeWidth={0.008}
      />
      <circle
        cx={n(front.dx * width)}
        cy={n(o.hh * (1 - front.k))}
        r={n(ring * 0.51)}
        fill={on === "signal" ? INK : SIGNAL}
      />
    </svg>
  );
}
