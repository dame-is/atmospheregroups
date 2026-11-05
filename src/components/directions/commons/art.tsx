// Drawings for the printed things, in inline SVG. Riso colors only.

export const INK = {
  paper: "#fbf7ee",
  ink: "#1c1a17",
  pink: "#ff48b0",
  blue: "#2b47cf",
  yellow: "#ffc72c",
  green: "#00a463",
  orange: "#ff7a2f",
} as const;

const C = INK;

// Halftone bands: a sky that fades from solid ink to bare paper in steps.
function Halftone({
  id,
  color,
  rows,
  x = 0,
  width,
  cell = 9,
}: {
  id: string;
  color: string;
  rows: { y: number; h: number; r: number }[];
  x?: number;
  width: number;
  cell?: number;
}) {
  return (
    <>
      <defs>
        {rows.map((row) => (
          <pattern
            key={row.r}
            id={`${id}-${row.r}`}
            width={cell}
            height={cell}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <circle cx={cell / 2} cy={cell / 2} r={row.r} fill={color} />
          </pattern>
        ))}
      </defs>
      {rows.map((row) => (
        <rect
          key={row.r}
          x={x}
          y={row.y}
          width={width}
          height={row.h}
          fill={`url(#${id}-${row.r})`}
        />
      ))}
    </>
  );
}

const CROWD = [
  { x: 58, y: 461, s: 1.05, c: "paper" },
  { x: 92, y: 456, s: 1.18, c: "yellow" },
  { x: 126, y: 452, s: 0.94, c: "pink" },
  { x: 160, y: 449, s: 1.12, c: "ink" },
  { x: 194, y: 447, s: 0.98, c: "paper" },
  { x: 228, y: 446, s: 1.2, c: "yellow" },
] as const;

/** The poster's picture: open sky, a rising sun, a field, a group on the hill. */
export function SkyFieldArt() {
  const sky = [3.05, 2.75, 2.45, 2.15, 1.85, 1.55, 1.25, 0.95, 0.65].map((r, k) => ({
    y: 356 + k * 10,
    h: 10,
    r,
  }));
  const furrows = [-260, -170, -80, 10, 100, 190, 280, 370, 460, 550, 640, 730, 820];
  return (
    <svg viewBox="0 0 520 540" aria-hidden="true">
      <defs>
        <clipPath id="cmn-field">
          <path d="M0 464 C 150 434 330 436 520 456 L520 540 L0 540 Z" />
        </clipPath>
        <pattern
          id="cmn-hill"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3" cy="3" r="2.1" fill={C.green} />
        </pattern>
      </defs>
      <rect width="520" height="358" fill={C.blue} />
      <Halftone id="cmn-sky" color={C.blue} rows={sky} width={520} cell={6.4} />
      <circle cx="420" cy="404" r="78" fill={C.pink} />
      <path
        d="M0 430 C 110 406 230 410 318 422 S 470 410 520 416 L520 540 L0 540 Z"
        fill="url(#cmn-hill)"
      />
      <path d="M0 464 C 150 434 330 436 520 456 L520 540 L0 540 Z" fill={C.green} />
      <g clipPath="url(#cmn-field)" stroke={C.paper} strokeOpacity="0.26" strokeWidth="1.6">
        {furrows.map((f) => (
          <line key={f} x1="270" y1="438" x2={f} y2="560" />
        ))}
      </g>
      <path
        d={`M${CROWD.map((p) => `${p.x} ${p.y - 22 * p.s}`).join(" L")}`}
        fill="none"
        stroke={C.ink}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {CROWD.map((p) => (
        <g key={p.x} transform={`translate(${p.x} ${p.y}) scale(${p.s})`} fill={C[p.c]}>
          <rect x="-10" y="-36" width="20" height="38" rx="10" />
          <circle cx="0" cy="-47" r="8.5" />
        </g>
      ))}
    </svg>
  );
}

/** An open book, printed in two passes that don't quite line up. */
export function BookArt() {
  const left = "M100 22 C 76 8 42 6 12 15 L12 82 C 42 74 76 76 100 90 Z";
  const right = "M100 22 C 124 8 158 6 188 15 L188 82 C 158 74 124 76 100 90 Z";
  return (
    <svg viewBox="0 0 200 96" aria-hidden="true">
      <g transform="translate(4 3)" fill={C.pink}>
        <path d={left} />
        <path d={right} />
      </g>
      <g fill="none" stroke={C.blue} strokeWidth="3.4" strokeLinejoin="round">
        <path d={left} />
        <path d={right} />
        <path
          d="M26 32 C 50 26 74 28 90 36 M26 46 C 50 40 74 42 90 50 M26 60 C 50 54 74 56 90 64 M110 36 C 126 28 150 26 174 32 M110 50 C 126 42 150 40 174 46 M110 64 C 126 56 150 54 174 60"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** A mug of coffee under a pink sun, with a matchbox on the table. */
export function CoffeeArt() {
  return (
    <svg viewBox="0 0 290 200" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern
          id="cmn-table"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="4" cy="4" r="1.6" fill={C.paper} />
        </pattern>
      </defs>
      <rect width="290" height="200" fill={C.green} />
      <circle cx="222" cy="58" r="38" fill={C.pink} />
      <rect y="160" width="290" height="40" fill="url(#cmn-table)" />
      <g fill="none" stroke={C.paper} strokeWidth="5" strokeLinecap="round">
        <path d="M124 62 C 116 52 132 46 124 34" />
        <path d="M142 58 C 134 46 152 40 142 26" />
        <path d="M160 62 C 152 52 168 46 160 34" />
      </g>
      <ellipse cx="142" cy="168" rx="66" ry="9" fill={C.paper} />
      <path d="M190 112 a 17 17 0 0 1 0 34" fill="none" stroke={C.paper} strokeWidth="9" />
      <path
        d="M96 86 H 188 L 180 150 C 178 160 170 164 160 164 H 124 C 114 164 106 160 104 150 Z"
        fill={C.paper}
      />
      <ellipse cx="142" cy="88" rx="46" ry="8" fill={C.green} />
      <path
        d="M142 94 C 134 88 130 84 134 81 C 137 79 140 80 142 83 C 144 80 147 79 150 81 C 154 84 150 88 142 94 Z"
        fill={C.paper}
      />
      <g transform="translate(26 136) rotate(-8)">
        <rect width="52" height="24" rx="2" fill={C.yellow} />
        <rect y="9" width="52" height="6" fill={C.pink} />
      </g>
      <g transform="translate(36 124) rotate(-24)">
        <rect width="34" height="3" rx="1.5" fill={C.paper} />
        <circle cx="35" cy="1.5" r="3.4" fill={C.pink} />
      </g>
    </svg>
  );
}

function burst(points: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let k = 0; k < points * 2; k++) {
    const r = k % 2 === 0 ? outer : inner;
    const t = (Math.PI * k) / points - Math.PI / 2;
    pts.push(`${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
}

const BURST = burst(22, 108, 96);

/** Austin Run Club's die-cut sticker. */
export function RunSticker({
  id = "cmn-ring",
  ring = "AUSTIN · SATURDAYS 6:30 AM · 38 RUNNERS ·",
}: {
  id?: string;
  ring?: string;
}) {
  return (
    <svg viewBox="-124 -124 248 248" aria-hidden="true" className="cmn-sticker">
      <defs>
        <path id={id} d="M0 -81 A81 81 0 1 1 -0.1 -81" />
      </defs>
      <path d={BURST} fill={C.paper} stroke={C.paper} strokeWidth="18" strokeLinejoin="round" />
      <path d={BURST} fill={C.pink} stroke={C.pink} strokeWidth="5" strokeLinejoin="round" />
      <text
        fill={C.paper}
        fontSize="11.5"
        style={{ fontFamily: "var(--c-block)" }}
        textLength="500"
        lengthAdjust="spacing"
      >
        <textPath href={`#${id}`}>{ring}</textPath>
      </text>
      <circle r="66" fill={C.yellow} />
      <g fill={C.orange}>
        <path d="M-26 -30 A26 26 0 0 1 26 -30 Z" />
        <rect x="-34" y="-27" width="68" height="3.5" rx="1.7" />
      </g>
      <g stroke={C.orange} strokeWidth="3.5" strokeLinecap="round">
        <path d="M0 -62 V-68 M-22 -56 L-25 -61 M22 -56 L25 -61 M-37 -44 L-42 -47 M37 -44 L42 -47" />
      </g>
      <text
        textAnchor="middle"
        fill={C.pink}
        style={{ fontFamily: "var(--c-sticker)" }}
        fontSize="26"
      >
        <tspan x="0" y="6">
          Austin
        </tspan>
        <tspan x="0" y="34">
          Run Club
        </tspan>
      </text>
    </svg>
  );
}

function Runner({ x, y, s = 1, step = 0 }: { x: number; y: number; s?: number; step?: number }) {
  const a = step ? -1 : 1;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      stroke={C.ink}
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <circle cx="1.5" cy="-27" r="3.6" fill={C.ink} stroke="none" />
      <path d="M1 -22 L -1 -10" />
      <path d={`M-1 -10 L ${5 * a} -4 L ${3 * a} 2`} />
      <path d={`M-1 -10 L ${-6 * a} -3 L ${-10 * a} -2`} />
      <path d={`M0.5 -19 L ${6 * a} -14 L ${9 * a} -18`} />
      <path d={`M0.5 -19 L ${-5 * a} -15`} />
    </g>
  );
}

/** A photo print: Austin Run Club on the ridge at sunrise. */
export function DawnPhotoArt() {
  return (
    <svg viewBox="0 0 200 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="cmn-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3550c9" />
          <stop offset="0.45" stopColor="#c879c9" />
          <stop offset="0.72" stopColor="#ff9f8a" />
          <stop offset="0.9" stopColor="#ffd59a" />
        </linearGradient>
        <radialGradient id="cmn-glow">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.35" stopColor="#ffe6a8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="180" fill="url(#cmn-dawn)" />
      <circle cx="138" cy="118" r="60" fill="url(#cmn-glow)" />
      <circle cx="138" cy="118" r="17" fill="#fff8e4" />
      <path d="M0 122 C 40 104 80 110 120 120 S 180 112 200 116 V180 H0 Z" fill="#4f9a6a" />
      <path d="M0 146 C 50 128 110 128 200 142 V180 H0 Z" fill="#1d6b42" />
      <Runner x={46} y={138} s={0.95} />
      <Runner x={66} y={136} s={1.05} step={1} />
      <Runner x={86} y={134} s={0.9} />
      <Runner x={104} y={133} s={1} step={1} />
      <Runner x={122} y={133} s={0.85} />
    </svg>
  );
}
