// The map itself, drawn once at build time. A server component: the page
// ships this as plain SVG. Layers from the bottom: water, land tints and
// contours, relief shading, woods, the grid, the river, the walled gardens,
// roads, the sea route, then the places and their names.

import s from "./atlas.module.css";
import {
  CELL,
  H,
  HARBORS,
  PLOTS,
  type Pt,
  RIVER,
  ROADS,
  SEA_ROUTE,
  TOWNS,
  TRAILHEADS,
  W,
} from "./geo";
import { buildTerrain, curve, PATH_SCALE } from "./terrain";

// Land tints from the shore up: meadow green, dry grass, pale stone.
const RAMP: [number, [number, number, number]][] = [
  [0, [186, 224, 146]],
  [0.2, [208, 232, 164]],
  [0.46, [231, 236, 194]],
  [0.72, [243, 238, 219]],
  [1, [255, 251, 243]],
];
const DEPTH_FILLS = ["#4f9fe3", "#71b4ec", "#9bcbf3"];
const SEA_BASE = "#3a8edb";

export function rampColor(t: number): string {
  for (let i = 0; i < RAMP.length - 1; i++) {
    const [t0, a] = RAMP[i];
    const [t1, b] = RAMP[i + 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0);
      const c = a.map((v, j) => Math.round(v + (b[j] - v) * k));
      return `rgb(${c.join(" ")})`;
    }
  }
  return "rgb(255 251 243)";
}

// A small seeded random source, so the map is the same on every build.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const k = (n: number) => Math.round(n * 10) / 10;

// A town: houses along a main street and a cross street. More people, more
// houses.
function town(at: Pt, pop: number, seed: number) {
  const r = rng(seed);
  const angle = r() * 50 - 25;
  const reach = 12 + Math.sqrt(pop) * 3.1;
  const count = Math.round(6 + Math.sqrt(pop) * 1.8);
  const dir = (deg: number): Pt => [
    Math.cos((deg * Math.PI) / 180),
    Math.sin((deg * Math.PI) / 180),
  ];
  const streets = [
    { d: dir(angle), len: reach, a: angle },
    { d: dir(angle + 90), len: reach * 0.6, a: angle + 90 },
  ];
  const houses: { x: number; y: number; w: number; h: number; a: number }[] = [];
  for (let i = 0; i < count; i++) {
    const st = streets[i % 3 === 2 ? 1 : 0];
    const along = (r() * 2 - 1) * st.len;
    const side = (r() < 0.5 ? -1 : 1) * (6 + r() * 3.5);
    houses.push({
      x: at[0] + st.d[0] * along - st.d[1] * side,
      y: at[1] + st.d[1] * along + st.d[0] * side,
      w: 6 + r() * 5,
      h: 4.5 + r() * 2.5,
      a: st.a + (r() - 0.5) * 10,
    });
  }
  const streetPaths = streets
    .map(
      (st) =>
        `M${k(at[0] - st.d[0] * st.len * 1.1)} ${k(at[1] - st.d[1] * st.len * 1.1)}L${k(at[0] + st.d[0] * st.len * 1.1)} ${k(at[1] + st.d[1] * st.len * 1.1)}`,
    )
    .join("");
  return { houses, streets: streetPaths, reach };
}

// A switchback trail from a trailhead up to the summit.
function switchbacks(from: Pt, to: Pt, turns: number, swing: number): Pt[] {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const pts: Pt[] = [from];
  for (let i = 1; i < turns; i++) {
    const t = i / turns;
    const side = i % 2 ? 1 : -1;
    const amp = swing * (1 - t * 0.55);
    pts.push([from[0] + dx * t + nx * side * amp, from[1] + dy * t + ny * side * amp]);
  }
  pts.push(to);
  return pts;
}

// A river that wanders a little either side of its course.
function meander(pts: Pt[], amp: number, seed: number): Pt[] {
  const r = rng(seed);
  const out: Pt[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.round(len / 34));
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    for (let j = 1; j <= n; j++) {
      const t = j / n;
      const w = i === pts.length - 2 && j === n ? 0 : (r() * 2 - 1) * amp * (0.5 + i / pts.length);
      out.push([ax + (bx - ax) * t + nx * w, ay + (by - ay) * t + ny * w]);
    }
  }
  return out;
}

function polygon(pts: Pt[]): string {
  return `M${pts.map((p) => p.join(" ")).join("L")}Z`;
}

const GRID_X = Array.from({ length: W / CELL - 1 }, (_, i) => (i + 1) * CELL);
const GRID_Y = Array.from({ length: H / CELL - 1 }, (_, i) => (i + 1) * CELL);

export function MapSvg() {
  const t = buildTerrain();
  const land = t.levels.filter((l) => l.kind !== "depth");
  const depth = t.levels.filter((l) => l.kind === "depth");
  const coast = land[0];
  const tint = (i: number) => rampColor(i / Math.max(1, land.length - 1));
  const summit: Pt = [t.summit.x, t.summit.y];

  const river = meander(RIVER, 13, 5);
  const third = Math.floor(river.length / 3);
  const riverParts = [
    { d: curve(river.slice(0, third + 1)), w: 2.4 },
    { d: curve(river.slice(third, third * 2 + 1)), w: 3.4 },
    { d: curve(river.slice(third * 2)), w: 4.8 },
  ];

  return (
    <svg
      className={s.map}
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="A made-up map. Walled gardens on the western plain, open country in the middle, three settlements joined by roads, two harbors on the east coast and a survey mark on the highest peak."
    >
      <defs>
        <path id="atlas-coast" d={coast.d} />
        <path id="atlas-woods" d={t.woods} />
        <pattern
          id="atlas-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#dedad2" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#b4ada1" strokeWidth="1.5" />
        </pattern>
        <pattern id="atlas-trees" width="16" height="14" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.4" fill="#4f9150" fillOpacity="0.5" />
          <circle cx="12" cy="11" r="2.4" fill="#4f9150" fillOpacity="0.5" />
        </pattern>
        <marker
          id="atlas-arrow"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" fill="#ff5a1f" />
        </marker>
        <path id="atlas-sea-route" d={curve(SEA_ROUTE)} />
        <path id="atlas-river-label" d={curve(RIVER.slice(6))} />
        {ROADS.map((r) => (
          <path key={r.id} id={`atlas-road-${r.id}`} d={curve(r.pts)} />
        ))}
      </defs>

      {/* Water and the land, as stacked closed contours */}
      <rect width={W} height={H} fill={SEA_BASE} />
      <g transform={`scale(${1 / PATH_SCALE})`}>
        {depth.map((l, i) => (
          <path
            key={l.value}
            d={l.d}
            fill={DEPTH_FILLS[i]}
            fillRule="evenodd"
            stroke="#ffffff"
            strokeOpacity="0.4"
            strokeWidth="1.4"
          />
        ))}
        <use
          href="#atlas-coast"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.28"
          strokeWidth="44"
        />
        <use
          href="#atlas-coast"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="18"
        />
        {land.map((l, i) =>
          i === 0 ? (
            <use key={l.value} href="#atlas-coast" fill={tint(0)} fillRule="evenodd" />
          ) : (
            <path
              key={l.value}
              d={l.d}
              fill={tint(i)}
              fillRule="evenodd"
              stroke={l.index ? "rgb(52 104 66 / 0.6)" : "rgb(60 118 76 / 0.32)"}
              strokeWidth={l.index ? 2.6 : 1.3}
            />
          ),
        )}
      </g>

      {/* Relief shading, rendered to a PNG at build time (relief.ts) */}
      <image
        href="/directions/atlas/relief.png"
        width={W}
        height={H}
        preserveAspectRatio="none"
        className={s.relief}
      />

      <g transform={`scale(${1 / PATH_SCALE})`}>
        <use href="#atlas-woods" fill="#8fc777" fillOpacity="0.32" fillRule="evenodd" />
        <use
          href="#atlas-woods"
          fill="url(#atlas-trees)"
          fillRule="evenodd"
          stroke="#4f8f4c"
          strokeOpacity="0.4"
          strokeWidth="1.2"
          strokeDasharray="2 5"
        />
        <use href="#atlas-coast" fill="none" stroke="#1f69b4" strokeWidth="2.6" />
      </g>

      {/* The lettered grid */}
      <g className={s.grid}>
        {GRID_X.map((x) => (
          <line key={`x${x}`} x1={x} x2={x} y1={0} y2={H} />
        ))}
        {GRID_Y.map((y) => (
          <line key={`y${y}`} y1={y} y2={y} x1={0} x2={W} />
        ))}
      </g>

      {/* Contour heights and spot heights */}
      {t.labels.map((l) => (
        <text
          key={`${l.x}-${l.y}`}
          className={s.contourLabel}
          transform={`translate(${k(l.x)} ${k(l.y)}) rotate(${l.angle})`}
          style={{ stroke: tint(l.level - depth.length) }}
        >
          {l.text}
        </text>
      ))}
      {t.spots.map((p) => (
        <g key={`${p.x}-${p.y}`} className={s.spot}>
          <circle cx={p.x} cy={p.y} r="2.2" />
          <text x={p.x + 6} y={p.y + 3.5}>
            {p.m}
          </text>
        </g>
      ))}

      {/* Relay River, widening as it goes */}
      {riverParts.map((p) => (
        <path key={p.w} d={p.d} className={s.riverHalo} style={{ strokeWidth: p.w + 4 }} />
      ))}
      {riverParts.map((p) => (
        <path key={p.w} d={p.d} className={s.river} style={{ strokeWidth: p.w }} />
      ))}
      <text className={s.waterLabel} dy="-12" style={{ fontSize: 17 }}>
        <textPath href="#atlas-river-label" startOffset="40%" textAnchor="middle">
          Relay River
        </textPath>
      </text>
      <text className={s.lakeLabel} x="430" y="1328" textAnchor="middle">
        Quiet Lake
      </text>
      <text className={s.bayLabel} x="1712" y="1262" textAnchor="middle">
        Firehose Bay
      </text>

      {/* The walled gardens */}
      {PLOTS.map((p) => {
        const d = polygon(p.pts);
        return (
          <g key={p.name} className={s.plot}>
            <path d={d} fill="url(#atlas-hatch)" />
            <path d={d} className={s.fenceRail} />
            <path d={d} className={s.fenceRailInner} />
            <path d={d} className={s.fencePosts} />
            {p.stuck.map((g) => (
              <g key={g.name}>
                <rect x={g.at[0] - 4} y={g.at[1] - 4} width="8" height="8" className={s.stuckDot} />
                <text x={g.at[0] + 9} y={g.at[1] + 4} className={s.stuckLabel}>
                  {g.name}
                </text>
              </g>
            ))}
            <text x={p.label[0]} y={p.label[1]} textAnchor="middle" className={s.plotName}>
              {p.name.toUpperCase()}
            </text>
            <text x={p.label[0]} y={p.label[1] + 18} textAnchor="middle" className={s.plotNote}>
              PRIVATE · MEMBERS ONLY
            </text>
          </g>
        );
      })}
      <text x="395" y="104" textAnchor="middle" className={s.regionGrey}>
        THE WALLED GARDENS
      </text>

      {/* Footpaths up to the survey mark */}
      {TRAILHEADS.map((th, i) => (
        <path
          key={th.id}
          d={curve(switchbacks(th.at, summit, 5 + i, 46))}
          className={s.hikingTrail}
        />
      ))}

      {/* Roads are apps */}
      {ROADS.map((r) => (
        <g key={r.id} className={s[r.kind]}>
          <use href={`#atlas-road-${r.id}`} className={s.casing} />
          <use href={`#atlas-road-${r.id}`} className={s.core} />
        </g>
      ))}
      {ROADS.map((r) => (
        <text key={r.id} className={s.roadLabel} dy={r.kind === "road" ? -10 : -8}>
          <textPath
            href={`#atlas-road-${r.id}`}
            startOffset={`${r.labelAt * 100}%`}
            textAnchor="middle"
          >
            {r.name.toUpperCase()}
          </textPath>
        </text>
      ))}

      {/* A group moving hosts: Port Alder to Kestrel Harbor */}
      <use href="#atlas-sea-route" className={s.seaRouteHalo} />
      <use href="#atlas-sea-route" className={s.seaRoute} markerEnd="url(#atlas-arrow)" />
      <text className={s.routeNote} dy="-12">
        <textPath href="#atlas-sea-route" startOffset="52%" textAnchor="middle">
          moving to a new host
        </textPath>
      </text>
      <g className={s.boat}>
        <animateMotion
          dur="10s"
          repeatCount="indefinite"
          rotate="0"
          keyTimes="0;1"
          keyPoints="0.1;0.94"
          calcMode="linear"
        >
          <mpath href="#atlas-sea-route" />
        </animateMotion>
        <rect x="-62" y="-36" width="124" height="20" rx="10" />
        <text y="-22.5" textAnchor="middle">
          52 VOLUNTEERS ABOARD
        </text>
        <path d="M-12 -2h24l-5 7h-14z" />
        <path d="M0 -12v10M0 -11l7 7h-7" className={s.mast} />
      </g>

      {/* Harbors are hosts */}
      {HARBORS.map((h) => (
        <g key={h.id} className={s.harbor} transform={`translate(${h.at[0]} ${h.at[1]})`}>
          <path d={`M0 0v${h.pier}m-8 0h16`} className={s.pier} />
          <circle r="13" className={s.harborDisc} />
          <path
            d="M0 -7.5a2 2 0 1 0 0.01 0M0 -5.5v12M-4 -2.5h8M-6.5 1.8a6.8 6.8 0 0 0 13 0"
            className={s.anchor}
          />
          <text x="20" y="-2" className={s.placeLabel}>
            {h.name.toUpperCase()}
          </text>
          <text x="20" y="12" className={s.placeSub}>
            HARBOR · A HOST
          </text>
        </g>
      ))}

      {/* Settlements are groups */}
      {TOWNS.map((tw, i) => {
        const plan = town(tw.at, tw.pop, 11 + i * 7);
        const anchor =
          tw.labelSide === "left" ? "end" : tw.labelSide === "right" ? "start" : "middle";
        const off = plan.reach + 12;
        const lx = tw.labelSide === "left" ? -off : tw.labelSide === "right" ? off : 0;
        const ly = tw.labelSide === "above" ? -off - 8 : tw.labelSide === "below" ? off + 14 : -2;
        return (
          <g key={tw.id} className={s.town}>
            <circle cx={tw.at[0]} cy={tw.at[1]} r={plan.reach + 8} className={s.townRing} />
            <path d={plan.streets} className={s.street} />
            {plan.houses.map((b) => (
              <rect
                key={`${k(b.x)}-${k(b.y)}`}
                x={k(b.x - b.w / 2)}
                y={k(b.y - b.h / 2)}
                width={k(b.w)}
                height={k(b.h)}
                transform={`rotate(${k(b.a)} ${k(b.x)} ${k(b.y)})`}
              />
            ))}
            <g transform={`translate(${tw.at[0] + lx} ${tw.at[1] + ly})`}>
              <text textAnchor={anchor} className={s.townName}>
                {tw.name.toUpperCase()}
              </text>
              <text textAnchor={anchor} y="16" className={s.placeSub}>
                POP. {tw.pop} {tw.noun.toUpperCase()}
              </text>
            </g>
          </g>
        );
      })}

      {/* Trailheads: one way in for each audience */}
      {TRAILHEADS.map((th) => (
        <a key={th.id} href={th.href} tabIndex={-1} className={s.trailhead}>
          <g transform={`translate(${th.at[0]} ${th.at[1]})`}>
            <rect x="-11" y="-11" width="22" height="22" rx="4" />
            <path d="M-6 5l6-10l6 10M-2.5 0h5" />
            <text x="18" y="-1" className={s.placeLabel}>
              {th.name.toUpperCase()}
            </text>
            <text x="18" y="13" className={s.placeSub}>
              TRAILHEAD
            </text>
          </g>
        </a>
      ))}

      {/* The survey mark on Lexicon Peak is the standard */}
      <a href="/docs/" tabIndex={-1} className={s.survey}>
        <g transform={`translate(${summit[0]} ${summit[1]})`}>
          <circle r="30" className={s.surveyHalo} />
          <path d="M0 -15L13 8.5H-13Z" />
          <circle r="2.6" className={s.surveyDot} />
          <text x="40" y="-3" className={s.placeLabel}>
            LEXICON PEAK
          </text>
          <text x="40" y="12" className={s.placeSub}>
            SURVEY MARK · {t.summit.m} M
          </text>
        </g>
      </a>

      {/* Region names */}
      <text x="1190" y="770" textAnchor="middle" className={s.regionBig}>
        OPEN COUNTRY
      </text>
      <text x="1560" y="96" textAnchor="middle" className={s.regionRange}>
        THE HIGH COUNTRY
      </text>
    </svg>
  );
}
