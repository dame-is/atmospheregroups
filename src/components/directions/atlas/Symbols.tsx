import type { SymbolKind } from "./geo";

// The legend's little swatches, drawn the way the map draws each thing.
export function LegendSymbol({ kind }: { kind: SymbolKind }) {
  return (
    <svg viewBox="0 0 36 24" width="36" height="24" aria-hidden="true" focusable="false">
      {kind === "garden" && (
        <>
          <defs>
            <pattern
              id="lg-hatch"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="4" height="4" fill="#dedad2" />
              <line x1="0" y1="0" x2="0" y2="4" stroke="#aaa395" strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect x="4" y="4" width="28" height="16" fill="url(#lg-hatch)" />
          <rect x="4" y="4" width="28" height="16" fill="none" stroke="#4f4a43" strokeWidth="1.4" />
          <rect
            x="4"
            y="4"
            width="28"
            height="16"
            fill="none"
            stroke="#4f4a43"
            strokeWidth="4"
            strokeDasharray="1.4 5.6"
          />
        </>
      )}
      {kind === "country" && (
        <>
          <rect x="2" y="2" width="32" height="20" rx="2" fill="#d3e9a8" />
          <path
            d="M3 17c6-6 10 2 15-3s9-6 15-2M3 11c5-5 9 1 14-3s8-4 16-2M8 21c4-3 8 0 12-2s7-3 12-1"
            fill="none"
            stroke="#3c764c"
            strokeOpacity="0.6"
            strokeWidth="1"
          />
        </>
      )}
      {kind === "town" && (
        <g fill="#2a2420">
          <rect x="9" y="7" width="6" height="4" transform="rotate(-12 12 9)" />
          <rect x="17" y="6" width="5" height="4" transform="rotate(-12 19 8)" />
          <rect x="11" y="13" width="5" height="4" transform="rotate(-12 13 15)" />
          <rect x="19" y="12" width="7" height="4" transform="rotate(-12 22 14)" />
          <rect x="24" y="5" width="4" height="3" transform="rotate(-12 26 6)" />
        </g>
      )}
      {kind === "road" && (
        <>
          <path d="M2 9h32" stroke="#3b3127" strokeWidth="6" />
          <path d="M2 9h32" stroke="#ffd23f" strokeWidth="3.6" />
          <path d="M2 18h32" stroke="#e2442b" strokeWidth="2" strokeDasharray="5 3" />
        </>
      )}
      {kind === "harbor" && (
        <g transform="translate(18 12)">
          <circle r="9.5" fill="#fff" stroke="#1f69b4" strokeWidth="1.3" />
          <path
            d="M0 -5.5a1.5 1.5 0 1 0 0.01 0M0 -4v9M-3 -1.8h6M-4.8 1.4a5 5 0 0 0 9.6 0"
            fill="none"
            stroke="#1f69b4"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      )}
      {kind === "trailhead" && (
        <g transform="translate(18 12)">
          <rect x="-8" y="-8" width="16" height="16" rx="3" fill="#1f7a4a" />
          <path
            d="M-4.5 4l4.5-7.5l4.5 7.5M-2 0h4"
            fill="none"
            stroke="#fff"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
      )}
      {kind === "survey" && (
        <g transform="translate(18 13)">
          <path d="M0 -9L8.5 6H-8.5Z" fill="#fff" stroke="#16211b" strokeWidth="1.5" />
          <circle r="1.8" fill="#16211b" />
        </g>
      )}
    </svg>
  );
}

// A compass rose: a north needle in signal orange over a ring of ticks.
export function Compass() {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="-40 -40 80 80" width="76" height="76" aria-hidden="true" focusable="false">
      <circle r="30" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.8" />
      <circle r="21" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.8" />
      {ticks.map((a) => (
        <line
          key={a}
          y1={-30}
          y2={a % 90 === 0 ? -24 : -27.5}
          transform={`rotate(${a})`}
          stroke="currentColor"
          strokeOpacity={a % 90 === 0 ? 0.8 : 0.4}
          strokeWidth="0.8"
        />
      ))}
      <path d="M0 -26L5 0L0 4L-5 0Z" fill="#ff5a1f" />
      <path d="M0 26L5 0L0 -4L-5 0Z" fill="currentColor" fillOpacity="0.8" />
      <path d="M-26 0L0 -3L0 3Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M26 0L0 -3L0 3Z" fill="currentColor" fillOpacity="0.25" />
      <circle r="2" fill="#fffcf5" stroke="currentColor" strokeWidth="0.8" />
      <text
        y="-32.5"
        textAnchor="middle"
        fontSize="8"
        fontWeight="600"
        fill="currentColor"
        style={{ fontFamily: "var(--atlas-sans)" }}
      >
        N
      </text>
    </svg>
  );
}
