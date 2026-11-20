import type { CSSProperties } from "react";
import { FootBottom, FootNames } from "@/components/site/Foot";
import { site } from "@/lib/site";
import s from "./options.module.css";

// Things that could stand in the foot in place of the name with the cloud
// blowing through it (FootWord in src/components/site/Foot.tsx). Sketches for
// Dame to pick from, shown together at /directions/foot/. Each one is what
// goes under the foot's ways on: the line of projects, the band, the last
// line. Whichever is picked moves into Foot.tsx and the rest go.

// ------------------------------------------------------------------ clouds

// A group, drawn as the mark draws it (src/components/site/Mark.tsx): three
// sheets of cut paper, members, roles and account, with the account's dot on
// the front one. Out in the sky the dot is ringed, as on the landing page.
// The two sheets behind are the front one's color faded off into --far.
function Cloud({ ring = false }: { ring?: boolean }) {
  return (
    <svg className={s.art} viewBox="1 1 22 14" aria-hidden="true">
      <g className={s.back}>
        <circle cx="5" cy="11" r="4" />
        <circle cx="11" cy="7" r="6" />
        <circle cx="18" cy="10" r="5" />
        <rect x="5" y="11" width="13" height="4" />
      </g>
      <g className={s.middle}>
        <circle cx="5.22" cy="12.04" r="2.96" />
        <circle cx="9.66" cy="9.08" r="4.44" />
        <circle cx="14.84" cy="11.3" r="3.7" />
        <rect x="5.22" y="12.04" width="9.62" height="2.96" />
      </g>
      <g className={s.front}>
        <circle cx="11.9" cy="13" r="2" />
        <circle cx="14.9" cy="11" r="3" />
        <circle cx="18.4" cy="12.5" r="2.5" />
        <rect x="11.9" y="13" width="6.5" height="2" />
        {ring ? <circle className={s.ring} cx="14.9" cy="11.4" r="1.75" /> : null}
        <circle className={s.dot} cx="14.9" cy="11.4" r={ring ? 0.9 : 1.5} />
      </g>
    </svg>
  );
}

// Liftoff's colors for the groups once they're out under the sky: the
// mustard first, then lavender, paper, mint and pink (clouds.ts). A paper
// cloud fades off into the sky behind it; a colored one into paper.
const PAPER = "#f1eee6";
const HUES = ["#eeb111", "#c9b8ff", PAPER, "#93e6bb", "#ffa3c9"];

interface Drift {
  /** Which of HUES. */
  hue: number;
  /** How big, in --unit. */
  k: number;
  /** How far down the air its top is, 0 to 1. */
  y: number;
  /** Where along its way it starts, 0 to 1. */
  x: number;
  /** Seconds to cross. */
  dur: number;
}

// Clouds drifting across a stretch of sky, left to right, each at its own
// pace, so the sky never looks the same twice and is never empty. Still with
// reduced motion, where each starts.
function Clouds({ drifts, className }: { drifts: readonly Drift[]; className?: string }) {
  return (
    <div className={className ? `${s.air} ${className}` : s.air} aria-hidden="true">
      {drifts.map((d) => (
        <div
          key={`${d.hue}-${d.x}-${d.y}`}
          className={s.cloud}
          style={
            {
              "--c": HUES[d.hue],
              "--far": HUES[d.hue] === PAPER ? "var(--sky)" : PAPER,
              "--k": d.k,
              "--y": d.y,
              "--x": d.x,
              "--dur": `${d.dur}s`,
            } as CSSProperties
          }
        >
          <Cloud ring />
        </div>
      ))}
    </div>
  );
}

// --------------------------------------------------------- 1. open sky

const OVER_NAME: readonly Drift[] = [
  { hue: 0, k: 1.15, y: 0.34, x: 0.38, dur: 150 },
  { hue: 2, k: 0.8, y: 0.12, x: 0.08, dur: 190 },
  { hue: 1, k: 0.7, y: 0.5, x: 0.7, dur: 170 },
  { hue: 3, k: 0.6, y: 0.16, x: 0.9, dur: 210 },
  { hue: 4, k: 0.55, y: 0.42, x: 0.22, dur: 230 },
];

/** The name stands on the horizon, the way "Groups" does at the end of the
 *  landing page's opening, with the groups' clouds over it. The foot ends in
 *  sky and field instead of ink. */
export function OpenSky() {
  return (
    <>
      <FootNames />
      <div className={s.land}>
        <div className={s.sky}>
          <Clouds drifts={OVER_NAME} className={s.over} />
          <p className={s.standing} aria-hidden="true">
            {site.name}
          </p>
        </div>
        <div className={s.field}>
          <FootBottom className={s.onField} />
        </div>
      </div>
    </>
  );
}

// --------------------------------------------------- 2. over the apps

const OVER_APPS: readonly Drift[] = [
  { hue: 0, k: 1.2, y: 0.4, x: 0.3, dur: 140 },
  { hue: 2, k: 0.85, y: 0.1, x: 0.62, dur: 180 },
  { hue: 1, k: 0.75, y: 0.52, x: 0.82, dur: 165 },
  { hue: 3, k: 0.65, y: 0.2, x: 0.05, dur: 200 },
  { hue: 4, k: 0.6, y: 0.58, x: 0.5, dur: 220 },
  { hue: 2, k: 0.5, y: 0.3, x: 0.96, dur: 240 },
];

/** No name. The groups drift over the projects that work with groups, which
 *  stand along the field: the cloud is the group and the apps are the ground
 *  it moves across, as on the landing page. */
export function OverApps() {
  return (
    <div className={s.land}>
      <div className={s.sky}>
        <Clouds drifts={OVER_APPS} className={s.tall} />
      </div>
      <div className={`${s.field} ${s.ground}`}>
        <FootNames className={s.apps} />
        <FootBottom className={s.onField} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------- 3. gust

// The letters, each with a place in the line and how heavy it's held when
// nothing moves: a gust caught halfway across.
const LETTERS = Array.from(site.name).map((ch, i, all) => {
  const at = (i - all.length * 0.42) / 2.6;
  return {
    id: `${i}`,
    ch: ch === " " ? " " : ch,
    i,
    still: Math.round(260 + 740 * Math.exp(-at * at)),
  };
});

/** The name in paper, set light. Every few seconds a gust runs through it,
 *  and each letter swells to full weight and back as it passes. */
export function Gust() {
  return (
    <>
      <FootNames />
      <p className={s.gust} aria-hidden="true">
        {LETTERS.map((l) => (
          <span
            key={l.id}
            className={s.cell}
            style={{ "--i": l.i, "--still": l.still } as CSSProperties}
          >
            <span className={s.hold}>{l.ch}</span>
            <span className={s.live}>{l.ch}</span>
          </span>
        ))}
      </p>
      <FootBottom />
    </>
  );
}

// ------------------------------------------------------ 4. the lockup

/** The cloud and the name together across the whole width, the way they sit
 *  in the head. The sheets drift apart a little and back. */
export function Lockup() {
  return (
    <>
      <FootNames />
      <p className={s.lockup} aria-hidden="true">
        <Cloud />
        <span className={s.lockupName}>{site.name}</span>
      </p>
      <FootBottom />
    </>
  );
}

// -------------------------------------------------------- 5. the strip

const IN_STRIP: readonly Drift[] = [
  { hue: 0, k: 1, y: 0.3, x: 0.2, dur: 120 },
  { hue: 2, k: 0.8, y: 0.12, x: 0.55, dur: 150 },
  { hue: 1, k: 0.7, y: 0.42, x: 0.85, dur: 170 },
];

/** No big name. A band of sky with a few small clouds, and the field under it
 *  with the last line on it. */
export function Strip() {
  return (
    <>
      <FootNames />
      <div className={s.land}>
        <div className={s.sky}>
          <Clouds drifts={IN_STRIP} className={s.thin} />
        </div>
        <div className={`${s.field} ${s.hairline}`}>
          <FootBottom className={s.onField} />
        </div>
      </div>
    </>
  );
}
