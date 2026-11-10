"use client";

// Drawn pieces: line icons, an icon for each app (each from a different
// maker), faces, and the made-up photos. No image files. The group's own
// picture is in avatar.tsx.

import { type CSSProperties, type ReactNode, useId } from "react";
import type { Person, WorldId } from "./store";

const ICONS = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  caret: <path d="m7 10 5 5 5-5" />,
  send: <path d="M5 12h13M13 6.5 18.5 12 13 17.5" />,
  pause: <path d="M9 6v12M15 6v12" />,
  play: <path d="M8.5 5.5v13l10-6.5Z" />,
  replay: <path d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5V8h3.5" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  exit: (
    <>
      <path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10" />
      <path d="M14.5 8 18.5 12l-4 4M18.5 12H9" />
    </>
  ),
  pin: (
    <>
      <path d="M9 4.5h6l-1 5 3 3H7l3-3Z" />
      <path d="M12 12.5V19" />
    </>
  ),
  home: (
    <>
      <path d="M4.5 11 12 4.5l7.5 6.5" />
      <path d="M6.5 9.5V19h11V9.5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m15.5 15.5 4 4" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z" />,
  image: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="m4 16 4.5-4.5 4 4 2.5-2.5L20 18" />
      <circle cx="15.5" cy="9.5" r="1.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  place: (
    <>
      <path d="M12 20s6-5.4 6-10a6 6 0 0 0-12 0c0 4.6 6 10 6 10Z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
};

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 16,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={{ display: "inline-block", flex: "none" }}
    >
      {ICONS[name]}
    </svg>
  );
}

// One icon per app, each in its maker's own style.
export function AppIcon({ app, size = 40 }: { app: WorldId | "friendcorp"; size?: number }) {
  const id = useId().replace(/:/g, "");
  const clip = `${id}c`;
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: "block", flex: "none" }}
    >
      <defs>
        <clipPath id={clip}>
          <rect width="48" height="48" rx="13" />
        </clipPath>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GRAD[app][0]} />
          <stop offset="1" stopColor={GRAD[app][1]} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="48" height="48" fill={`url(#${id}a)`} />
        {app === "friendcorp" && (
          <text
            x="24"
            y="31"
            textAnchor="middle"
            fontSize="21"
            fontWeight="700"
            fill="#fff"
            fontFamily="Arial, Helvetica, sans-serif"
          >
            fc
          </text>
        )}
        {app === "matinee" && (
          <>
            <path d="M10 15h28v6a3.2 3.2 0 0 0 0 6.4v6H10v-6a3.2 3.2 0 0 0 0-6.4Z" fill="#ffb547" />
            <path d="M30 17v15.4" stroke="#14181d" strokeWidth="1.8" strokeDasharray="2 2.4" />
          </>
        )}
        {app === "murmur" && (
          <g fill="#7cd0ff">
            {[
              [12, 30, 1.6],
              [15.5, 25.5, 2],
              [19.5, 22, 2.4],
              [24.5, 20.5, 2.8],
              [29.5, 21.5, 3],
              [33.5, 25, 3.2],
              [35, 30.5, 2.6],
              [21, 28, 1.4],
              [27, 27, 1.8],
            ].map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
            ))}
          </g>
        )}
        {app === "daybreak" && (
          <>
            <circle cx="24" cy="36" r="12" fill="#ff5a1f" />
            <path
              d="M24 15v4M10.5 22l3 2.5M37.5 22l-3 2.5"
              stroke="#ff5a1f"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <rect y="36" width="48" height="12" fill="#ffe9d4" />
            <path d="M8 36h32" stroke="#4a1c08" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {app === "albedo" && (
          <>
            <circle cx="24" cy="24" r="10" fill="none" stroke="#fff" strokeWidth="3.2" />
            <circle cx="24" cy="24" r="3.2" fill="#ffd36e" />
          </>
        )}
        {app === "dogear" && (
          <>
            <text
              x="23"
              y="34"
              textAnchor="middle"
              fontSize="27"
              fontStyle="italic"
              fill="#8c2f1e"
              fontFamily="var(--lg-dogear), Georgia, serif"
            >
              D
            </text>
            <path d="M34 0h14v14Z" fill="#d8c9a6" />
            <path d="M34 0v14h14" fill="#c4b38c" />
          </>
        )}
        {app === "open" && (
          <>
            <path d="M0 29c12-4 30-4 48 0v19H0Z" fill="#2faa58" />
            <path d="M0 35c14-2.6 32-2.2 48 0v13H0Z" fill="#1d7f41" />
            <circle cx="24" cy="18" r="6" fill="#fff" />
          </>
        )}
      </g>
    </svg>
  );
}

const GRAD: Record<WorldId | "friendcorp", [string, string]> = {
  friendcorp: ["#9ba1a9", "#7a8089"],
  matinee: ["#2a333d", "#14181d"],
  murmur: ["#13285e", "#0a1434"],
  daybreak: ["#fff0dd", "#ffc79c"],
  albedo: ["#1c1c1c", "#050505"],
  dogear: ["#f7f0de", "#eadcbc"],
  open: ["#7cc4ff", "#d8f0ff"],
};

// A person's face: a colored disc with an initial. "You" gets a sky.
export function Face({
  p,
  size = 28,
  ring,
  className,
}: {
  p: Person;
  size?: number;
  ring?: string;
  className?: string;
}) {
  const style: CSSProperties = {
    width: size,
    height: size,
    flex: "none",
    display: "inline-grid",
    placeItems: "center",
    borderRadius: "50%",
    background: p.you ? "linear-gradient(160deg, #2f8cff 0%, #8fd2ff 58%, #43b968 60%)" : p.color,
    color: "#fff",
    fontSize: p.you ? size * 0.32 : size * 0.42,
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: p.you ? "0.02em" : 0,
    boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
    fontFamily: "var(--font-geist), system-ui, sans-serif",
  };
  return (
    <span className={className} style={style} aria-hidden="true">
      {p.you ? "You" : p.name[0]}
    </span>
  );
}

/* Photos -------------------------------------------------------------------- */

// Seven pictures from the summer picnic, painted with gradients and shapes.
export function Scene({ scene, className }: { scene: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const u = (n: string) => `url(#${id}${n})`;
  const k = (n: string) => `${id}${n}`;
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <defs>
        <filter id={k("blur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={k("soft")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <radialGradient id={k("vig")} cx="50%" cy="50%" r="75%">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </radialGradient>
        <filter id={k("grain")}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        {SCENE_DEFS[scene % SCENE_DEFS.length](k)}
      </defs>
      {SCENES[scene % SCENES.length](u, k)}
      <rect width="400" height="300" fill={u("vig")} />
      <rect width="400" height="300" filter={u("grain")} opacity="0.09" />
    </svg>
  );
}

type K = (n: string) => string;
type U = (n: string) => string;

const SCENE_DEFS: ((k: K) => ReactNode)[] = [
  // 0: the river at golden hour
  (k) => (
    <>
      <linearGradient id={k("a")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff8f6b" />
        <stop offset="0.55" stopColor="#ffc58c" />
        <stop offset="1" stopColor="#ffe7b8" />
      </linearGradient>
      <linearGradient id={k("w")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e88a68" />
        <stop offset="1" stopColor="#4a2c55" />
      </linearGradient>
      <radialGradient id={k("sun")}>
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.35" stopColor="#fff0c4" />
        <stop offset="1" stopColor="#ffd08a" stopOpacity="0" />
      </radialGradient>
    </>
  ),
  // 1: blanket, books and scones
  (k) => (
    <>
      <pattern
        id={k("g")}
        width="40"
        height="40"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-14)"
      >
        <rect width="40" height="40" fill="#f6efe4" />
        <rect width="20" height="40" fill="#d8453b" opacity="0.55" />
        <rect width="40" height="20" fill="#d8453b" opacity="0.55" />
      </pattern>
    </>
  ),
  // 2: lanterns after the swap
  (k) => (
    <>
      <radialGradient id={k("n")} cx="50%" cy="35%" r="80%">
        <stop offset="0" stopColor="#1d2a5a" />
        <stop offset="1" stopColor="#04060f" />
      </radialGradient>
      <radialGradient id={k("l")}>
        <stop offset="0" stopColor="#fff2c4" />
        <stop offset="0.4" stopColor="#ffbe55" />
        <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
      </radialGradient>
    </>
  ),
  // 3: the big field
  (k) => (
    <>
      <linearGradient id={k("sky")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1f7cf0" />
        <stop offset="1" stopColor="#b9e2ff" />
      </linearGradient>
      <linearGradient id={k("f")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6fcf5f" />
        <stop offset="1" stopColor="#1f7a3a" />
      </linearGradient>
    </>
  ),
  // 4: shelf in room 2
  (k) => (
    <>
      <linearGradient id={k("wall")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8a5d3b" />
        <stop offset="1" stopColor="#3a2416" />
      </linearGradient>
      <radialGradient id={k("lamp")} cx="20%" cy="10%" r="80%">
        <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
      </radialGradient>
    </>
  ),
  // 5: fog on the footbridge
  (k) => (
    <>
      <linearGradient id={k("fog")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c7d3dc" />
        <stop offset="1" stopColor="#eef2f3" />
      </linearGradient>
    </>
  ),
  // 6: sunset from the bridge
  (k) => (
    <>
      <linearGradient id={k("dusk")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2a78" />
        <stop offset="0.45" stopColor="#d2558a" />
        <stop offset="0.8" stopColor="#ffb36b" />
      </linearGradient>
    </>
  ),
];

const SCENES: ((u: U, k: K) => ReactNode)[] = [
  (u) => (
    <>
      <rect width="400" height="300" fill={u("a")} />
      <circle cx="262" cy="150" r="70" fill={u("sun")} />
      <circle cx="262" cy="150" r="22" fill="#fffaf0" />
      <path
        d="M0 160c40-12 80-20 130-12s70 10 110 2 90-14 160-4v30H0Z"
        fill="#9b5a72"
        opacity="0.6"
      />
      <path
        d="M0 176c14-8 22-14 30-8s14-10 22-6 10-12 20-6 14-4 24 0 18-10 28-4 16 2 26-2 20 4 30 0 22-6 34 0 14-4 26 2 18-4 30 0 22 2 32-2 30 4 44 0 20 6 34 4v14H0Z"
        fill="#3a2342"
      />
      <rect y="180" width="400" height="120" fill={u("w")} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <rect
          key={i}
          x={262 - (34 - i * 2.4)}
          y={188 + i * 12}
          width={(34 - i * 2.4) * 2}
          height="2.4"
          rx="1.2"
          fill="#fff0c8"
          opacity={0.85 - i * 0.08}
        />
      ))}
      <path d="M0 262c60-6 120-4 180 2s140 4 220-6v42H0Z" fill="#2a1a33" opacity="0.6" />
    </>
  ),
  (u, k) => (
    <>
      <rect width="400" height="300" fill={u("g")} />
      <g filter={`url(#${k("soft")})`} opacity="0.35">
        <circle cx="128" cy="134" r="52" fill="#3a2016" />
        <rect
          x="222"
          y="86"
          width="120"
          height="150"
          rx="6"
          fill="#3a2016"
          transform="rotate(10 282 161)"
        />
        <circle cx="96" cy="236" r="30" fill="#3a2016" />
      </g>
      <circle cx="122" cy="126" r="50" fill="#fbfaf6" />
      <circle cx="122" cy="126" r="38" fill="#f1ece2" />
      <circle cx="110" cy="118" r="17" fill="#d9a35f" />
      <circle cx="136" cy="134" r="15" fill="#c88d48" />
      <circle cx="106" cy="114" r="5" fill="#f3d39b" opacity="0.7" />
      <g transform="rotate(10 280 155)">
        <rect x="218" y="78" width="122" height="152" rx="4" fill="#1f4e5f" />
        <rect x="330" y="82" width="8" height="144" fill="#efe6d0" />
        <rect x="236" y="104" width="76" height="6" rx="3" fill="#f1e6c8" opacity="0.9" />
        <rect x="236" y="118" width="52" height="4" rx="2" fill="#f1e6c8" opacity="0.6" />
      </g>
      <circle cx="90" cy="228" r="28" fill="#fbfaf6" />
      <circle cx="90" cy="228" r="20" fill="#6a3b22" />
      <path d="M116 222c12 0 14 14 0 14" stroke="#fbfaf6" strokeWidth="6" fill="none" />
    </>
  ),
  (u, k) => (
    <>
      <rect width="400" height="300" fill={u("n")} />
      <path
        d="M-10 70c80 40 150 50 210 40s140-40 210-20"
        stroke="#0b1022"
        strokeWidth="2"
        fill="none"
      />
      <g filter={`url(#${k("blur")})`} opacity="0.5">
        <circle cx="60" cy="210" r="22" fill="#ffb34d" />
        <circle cx="320" cy="230" r="30" fill="#ff7f50" />
        <circle cx="210" cy="250" r="18" fill="#ffd27a" />
        <circle cx="140" cy="260" r="12" fill="#ffa64d" />
        <circle cx="370" cy="180" r="14" fill="#ffd27a" />
      </g>
      {[
        [40, 88, 18],
        [110, 108, 22],
        [190, 112, 26],
        [270, 98, 22],
        [340, 82, 18],
      ].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y + r} r={r * 2.6} fill={u("l")} opacity="0.85" />
          <rect
            x={x - r * 0.62}
            y={y + r * 0.35}
            width={r * 1.24}
            height={r * 1.4}
            rx={r * 0.5}
            fill="#ffcf73"
          />
          <path d={`M${x} ${y - 6}V${y + r * 0.35}`} stroke="#0b1022" strokeWidth="1.5" />
        </g>
      ))}
      <path d="M0 270c80-10 160-14 240-8s120 6 160 0v38H0Z" fill="#05070f" />
    </>
  ),
  (u, k) => (
    <>
      <rect width="400" height="300" fill={u("sky")} />
      <g filter={`url(#${k("soft")})`} fill="#ffffff">
        <circle cx="120" cy="110" r="34" />
        <circle cx="160" cy="92" r="44" />
        <circle cx="206" cy="104" r="36" />
        <circle cx="240" cy="120" r="24" />
        <rect x="96" y="112" width="160" height="34" rx="17" />
        <circle cx="320" cy="60" r="16" opacity="0.85" />
        <circle cx="342" cy="56" r="20" opacity="0.85" />
      </g>
      <path d="M0 200c80-26 180-34 260-24s100 14 140 10v114H0Z" fill={u("f")} />
      <path d="M0 236c120-20 260-18 400 4v60H0Z" fill="#1f7a3a" opacity="0.55" />
      <g fill="#123b20">
        <rect x="300" y="146" width="7" height="44" rx="2" />
        <circle cx="303" cy="140" r="24" />
        <circle cx="290" cy="152" r="15" />
        <circle cx="318" cy="150" r="16" />
      </g>
      {[
        [150, 192],
        [164, 190],
        [178, 194],
        [92, 204],
      ].map(([x, y]) => (
        <g key={x} fill="#1c2a3a">
          <circle cx={x} cy={y - 10} r="3.2" />
          <rect x={x - 3} y={y - 7} width="6" height="11" rx="2.6" />
        </g>
      ))}
    </>
  ),
  (u) => (
    <>
      <rect width="400" height="300" fill={u("wall")} />
      {[70, 168, 266].map((y, row) => (
        <g key={y}>
          {Array.from({ length: 18 }, (_, i) => {
            const w = 12 + ((i * 7 + row * 5) % 9);
            const h = 58 + ((i * 13 + row * 11) % 26);
            const x = 14 + i * 21.5 + ((row * 3) % 5);
            const fills = [
              "#d94f30",
              "#f0c24a",
              "#2f6d8a",
              "#e9e1cf",
              "#5a8f4e",
              "#7a2e24",
              "#1f3a5f",
              "#c97a2b",
            ];
            return (
              <rect
                key={x}
                x={x}
                y={y - h}
                width={w}
                height={h}
                rx="1.5"
                fill={fills[(i + row * 3) % fills.length]}
                transform={i % 7 === 3 ? `rotate(-8 ${x} ${y})` : undefined}
              />
            );
          })}
          <rect x="0" y={y} width="400" height="9" fill="#2a180d" />
        </g>
      ))}
      <rect width="400" height="300" fill={u("lamp")} />
    </>
  ),
  (u, k) => (
    <>
      <rect width="400" height="300" fill={u("fog")} />
      <g filter={`url(#${k("blur")})`} fill="#8d9ba6" opacity="0.5">
        <ellipse cx="60" cy="150" rx="40" ry="70" />
        <ellipse cx="350" cy="140" rx="46" ry="80" />
      </g>
      <path
        d="M-10 196Q200 70 410 196"
        stroke="#4b5560"
        strokeWidth="7"
        fill="none"
        opacity="0.75"
      />
      <path
        d="M-10 182Q200 60 410 182"
        stroke="#4b5560"
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />
      {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => {
        const t = (x + 10) / 420;
        const y = 196 - 252 * t * (1 - t) + 1;
        const y2 = 182 - 244 * t * (1 - t);
        return (
          <path key={x} d={`M${x} ${y2}V${y}`} stroke="#4b5560" strokeWidth="1.6" opacity="0.5" />
        );
      })}
      <g fill="#2f363d" opacity="0.8">
        <circle cx="236" cy="117" r="4" />
        <rect x="232" y="120" width="8" height="15" rx="3.5" />
      </g>
      <rect y="210" width="400" height="90" fill="#dfe6ea" opacity="0.8" />
    </>
  ),
  (u) => (
    <>
      <rect width="400" height="300" fill={u("dusk")} />
      <circle cx="200" cy="196" r="38" fill="#ffe0a3" />
      <rect y="196" width="400" height="104" fill="#2b1838" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={200 - (40 - i * 5)}
          y={204 + i * 13}
          width={(40 - i * 5) * 2}
          height="3"
          rx="1.5"
          fill="#ffcf8a"
          opacity={0.8 - i * 0.11}
        />
      ))}
      <path d="M-10 214Q200 120 410 214" stroke="#1a0f24" strokeWidth="9" fill="none" />
      <path d="M-10 214V300M410 214V300" stroke="#1a0f24" strokeWidth="14" />
      {[60, 110, 160, 240, 290, 340].map((x) => {
        const t = (x + 10) / 420;
        const y = 214 - 188 * t * (1 - t);
        return <path key={x} d={`M${x} ${y}V${y + 26}`} stroke="#1a0f24" strokeWidth="2.4" />;
      })}
      <path d={"M-10 240H410"} stroke="#1a0f24" strokeWidth="4" />
    </>
  ),
];

// Film posters for Matinee, drawn as flat shapes. The title is set over them
// in the app's own type. `ink` is the color it's set in.
export const POSTER_INK = ["#14181d", "#3a1420", "#f4fff9", "#ffe2b3", "#26323a"];

export function Poster({ poster }: { poster: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 200 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      {POSTERS[poster % POSTERS.length](id)}
    </svg>
  );
}

const POSTERS: ((id: string) => ReactNode)[] = [
  // Fog, and a ring of ink.
  (id) => (
    <>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe6e9" />
          <stop offset="1" stopColor="#97a8b2" />
        </linearGradient>
      </defs>
      <rect width="200" height="300" fill={`url(#${id}f)`} />
      <circle
        cx="100"
        cy="128"
        r="52"
        fill="none"
        stroke="#1d242b"
        strokeWidth="10"
        strokeDasharray="250 18 40 18"
        strokeLinecap="round"
      />
      <path d="M0 236c50-10 140-12 200-4v68H0Z" fill="#3b464f" />
      <ellipse cx="150" cy="214" rx="9" ry="30" fill="#2a3138" />
    </>
  ),
  // Four sisters.
  () => (
    <>
      <rect width="200" height="300" fill="#f4cbc6" />
      {[
        [44, "#7a2e3a", 150],
        [80, "#2f5d62", 132],
        [116, "#d98c3f", 140],
        [152, "#4b3b6b", 156],
      ].map(([x, c, y]) => (
        <g key={x} fill={c as string}>
          <circle cx={x as number} cy={(y as number) - 18} r="11" />
          <rect x={(x as number) - 14} y={y as number} width="28" height="130" rx="14" />
        </g>
      ))}
    </>
  ),
  // A shimmer over the lighthouse.
  (id) => (
    <>
      <defs>
        <radialGradient id={`${id}s`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#ff9bd8" />
          <stop offset="0.45" stopColor="#7fffd4" stopOpacity="0.75" />
          <stop offset="1" stopColor="#0f3b2e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="300" fill="#0f3b2e" />
      <rect width="200" height="300" fill={`url(#${id}s)`} />
      <path d="M92 252V160l8-14 8 14v92Z" fill="#082219" />
      <path d="M0 250c60-8 140-8 200 0v50H0Z" fill="#082219" />
    </>
  ),
  // A tall window at dusk.
  () => (
    <>
      <rect width="200" height="300" fill="#1b2440" />
      <path d="M66 252V188a34 34 0 0 1 68 0v64Z" fill="#e8a34a" />
      <path d="M100 154v98M66 206h68" stroke="#1b2440" strokeWidth="5" />
      <path d="M0 252h200v48H0Z" fill="#121a30" />
      <path d="M66 252l-26 48h120l-26-48Z" fill="#e8a34a" opacity="0.25" />
    </>
  ),
  // A boat left on the sand.
  () => (
    <>
      <rect width="200" height="300" fill="#ece3d1" />
      <rect y="176" width="200" height="40" fill="#a8bcc0" />
      <rect y="216" width="200" height="84" fill="#d8c8a8" />
      <path d="M96 232h68l-10 16h-50Z" fill="#26323a" />
      <path d="M128 232v-46l-26 40Z" fill="#26323a" opacity="0.85" />
    </>
  ),
];
