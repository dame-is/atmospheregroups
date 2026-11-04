import type { CSSProperties, ReactNode } from "react";
import s from "./Sky.module.css";

// The sky every page opens under: a day sky with the sun, or a night sky
// with the moon, stars and a faint aurora, following the theme. Clouds
// drift across it and hills close it off at the bottom.
//
// size     "hero" fills the screen, "band" is a page header, "compact" is a
//          strip for long-form pages
// ground   the color the last curve fades into, so the sky meets the section
//          below it without a hard edge

export function Sky({
  size = "band",
  ground = "var(--paper)",
  children,
  className,
}: {
  size?: "hero" | "band" | "compact";
  ground?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`${s.sky} ${s[size]} ${className ?? ""}`}
      style={{ "--ground": ground } as CSSProperties}
    >
      <div className={s.backdrop} aria-hidden="true">
        <Stars />
        <div className={s.aurora} />
        <div className={s.sun} />
        <Clouds count={size === "hero" ? 6 : size === "band" ? 4 : 2} />
      </div>
      <div className={s.content}>{children}</div>
      <Hills />
    </section>
  );
}

// A fixed scatter of stars, the same on every build.
function Stars() {
  let seed = 20261104;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const stars = Array.from({ length: 140 }, () => ({
    x: rand() * 1000,
    y: rand() * 560,
    r: rand() < 0.08 ? 1.5 : rand() * 0.9 + 0.35,
    twinkle: rand() < 0.18,
    delay: rand() * 6,
  }));
  return (
    <svg
      className={s.stars}
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {stars.map((star) => (
        <circle
          key={`${star.x.toFixed(2)}-${star.y.toFixed(2)}`}
          cx={star.x}
          cy={star.y}
          r={star.r}
          className={star.twinkle ? s.twinkle : undefined}
          style={{ animationDelay: `${-star.delay}s` }}
        />
      ))}
    </svg>
  );
}

// x is where each cloud rests when motion is reduced.
const CLOUDS = [
  { top: "12%", x: "8vw", scale: 1.15, duration: 140, delay: -20 },
  { top: "30%", x: "70vw", scale: 0.7, duration: 110, delay: -75 },
  { top: "20%", x: "42vw", scale: 0.9, duration: 170, delay: -120 },
  { top: "44%", x: "86vw", scale: 0.55, duration: 95, delay: -40 },
  { top: "8%", x: "60vw", scale: 0.6, duration: 125, delay: -95 },
  { top: "38%", x: "22vw", scale: 1.0, duration: 190, delay: -150 },
];

function Clouds({ count }: { count: number }) {
  return (
    <>
      {CLOUDS.slice(0, count).map((c) => (
        <div
          key={c.delay}
          className={s.cloud}
          style={
            {
              top: c.top,
              "--x": c.x,
              "--scale": c.scale,
              animationDuration: `${c.duration}s`,
              animationDelay: `${c.delay}s`,
            } as CSSProperties
          }
        >
          <CloudShape />
        </div>
      ))}
    </>
  );
}

function CloudShape() {
  return (
    <svg viewBox="0 0 220 90" width="220" height="90" aria-hidden="true">
      <g fill="currentColor">
        <ellipse cx="62" cy="60" rx="46" ry="24" />
        <ellipse cx="102" cy="44" rx="42" ry="32" />
        <ellipse cx="146" cy="56" rx="40" ry="26" />
        <ellipse cx="178" cy="66" rx="30" ry="17" />
        <rect x="30" y="58" width="168" height="26" rx="13" />
      </g>
    </svg>
  );
}

function Hills() {
  return (
    <svg className={s.hills} viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true">
      <path
        className={s.hill1}
        d="M0 120 C 160 70 330 78 520 104 S 860 58 1060 82 S 1330 120 1440 92 V240 H0 Z"
      />
      <path
        className={s.hill2}
        d="M0 160 C 210 122 400 140 600 152 S 980 112 1190 134 S 1380 160 1440 150 V240 H0 Z"
      />
      <path
        className={s.hill3}
        d="M0 196 C 260 172 520 186 760 190 S 1200 170 1440 186 V240 H0 Z"
      />
      <path className={s.ground} d="M0 226 C 360 214 1080 214 1440 226 V240 H0 Z" />
    </svg>
  );
}
