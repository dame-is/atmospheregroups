import type { CSSProperties, ReactNode } from "react";
import type { Person } from "./script";
import s from "./thread.module.css";

// Line icons on a 24px grid, drawn for this direction. Always decorative: the
// text next to them says what they mean.
const ICONS = {
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  smile: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14c.9 1.4 2.1 2.1 3.5 2.1s2.6-.7 3.5-2.1" />
      <path d="M9.2 9.6h.01M14.8 9.6h.01" strokeWidth="2.6" />
    </>
  ),
  sad: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.6 16.2c.9-1.2 2-1.8 3.4-1.8s2.5.6 3.4 1.8" />
      <path d="M9.2 10h.01M14.8 10h.01" strokeWidth="2.6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
    </>
  ),
  pin: (
    <>
      <path d="M9 4h6l-1 5 3 3H7l3-3-1-5Z" />
      <path d="M12 12v8" />
    </>
  ),
  apps: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </>
  ),
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  arrow: <path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" />,
  down: <path d="M12 5v13M6.5 12.5 12 18l5.5-5.5" />,
  skip: <path d="M5.5 6.5 12 12l-6.5 5.5ZM12.5 6.5 19 12l-6.5 5.5Z" />,
  replay: <path d="M5 12a7 7 0 1 0 2.1-5M5 4.5V9h4.5" />,
  pause: <path d="M8.5 6.5v11M15.5 6.5v11" strokeWidth="2.8" />,
  resume: <path d="M8.5 6v12l9.5-6-9.5-6Z" fill="currentColor" />,
  send: <path d="M12 19V6M6.5 11 12 5.5l5.5 5.5" />,
  book: (
    <>
      <path d="M3.5 5.5c2.8-1.1 5.6-.9 8.5 1 2.9-1.9 5.7-2.1 8.5-1v13c-2.8-1.1-5.6-.9-8.5 1-2.9-1.9-5.7-2.1-8.5-1Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M15.5 15.5 20 20" />
    </>
  ),
  bell: (
    <>
      <path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5l1.5-1.5Z" />
      <path d="M10 20.5h4" />
    </>
  ),
  home: <path d="M4 11 12 4.5 20 11v8.5h-5.5V14h-5v5.5H4Z" />,
  play: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="M10.5 9.5v5l4-2.5-4-2.5Z" />
    </>
  ),
  shop: (
    <>
      <path d="M5 9h14l-1 10.5H6L5 9Z" />
      <path d="M9 9V7.5a3 3 0 0 1 6 0V9" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="9" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <circle cx="16.5" cy="9.5" r="2.6" />
      <path d="M15.5 14.2c2.4.1 4.3 1.7 4.9 4.8" />
    </>
  ),
  chart: <path d="M5 19.5V13M10 19.5V9M15 19.5v-4M20 19.5v-8" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8h.01" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  place: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className ? `${s.icon} ${className}` : s.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}

// A member's initial on their color. Indoors, a grey skin sits on top and fades
// when the group gets out.
export function Avatar({ person, className }: { person: Person; className?: string }) {
  return (
    <span
      className={className ? `${s.avatar} ${className}` : s.avatar}
      style={{ "--bg": person.bg, "--fg": person.fg } as CSSProperties}
      aria-hidden="true"
    >
      <span>{person.initial}</span>
    </span>
  );
}

// The dot between parts of a short line, with room around it. A line can
// break after it, never before.
export function Dot() {
  return (
    <>
      {" "}
      <span className={s.dot} aria-hidden="true">
        ·
      </span>{" "}
    </>
  );
}

export function GroupMark({ className }: { className?: string }) {
  return (
    <span className={className ? `${s.mark} ${className}` : s.mark} aria-hidden="true">
      <Icon name="book" />
    </span>
  );
}

// Small illustrations instead of photos, so the page loads no images.

export function SkyArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="th-link-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d8eec" />
          <stop offset="0.55" stopColor="#a9cdf8" />
          <stop offset="1" stopColor="#fdeccf" />
        </linearGradient>
        <radialGradient id="th-link-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe3a1" />
          <stop offset="0.35" stopColor="#ffd36b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="150" fill="url(#th-link-sky)" />
      <circle cx="300" cy="112" r="70" fill="url(#th-link-sun)" />
      <ellipse cx="90" cy="40" rx="46" ry="9" fill="#fff" opacity="0.55" />
      <ellipse cx="128" cy="46" rx="30" ry="7" fill="#fff" opacity="0.45" />
      <path d="M0 116 C 80 98, 160 104, 240 112 S 360 104, 400 100 V150 H0Z" fill="#a6db8a" />
      <path d="M0 132 C 90 116, 200 122, 290 130 S 380 128, 400 124 V150 H0Z" fill="#5fb865" />
      <g fill="#0b1733" opacity="0.78">
        <circle cx="150" cy="111" r="3" />
        <circle cx="160" cy="113" r="3" />
        <circle cx="170" cy="110" r="3" />
        <circle cx="181" cy="112" r="3" />
        <circle cx="191" cy="110" r="3" />
      </g>
    </svg>
  );
}

const PHOTOS: ReactNode[] = [
  // Reading in the park.
  <g key="park">
    <rect width="100" height="100" fill="#a9d0fa" />
    <rect y="30" width="100" height="40" fill="#d8eafc" />
    <circle cx="78" cy="22" r="9" fill="#ffd36b" />
    <path d="M0 62 C 30 52, 70 56, 100 60 V100 H0Z" fill="#7cc979" />
    <path d="M0 80 C 40 72, 70 76, 100 78 V100 H0Z" fill="#4faa5d" />
    <path d="M28 74 l30 -6 l12 12 l-30 6Z" fill="#e8553a" />
    <rect x="42" y="72" width="10" height="7" rx="1" fill="#fff" transform="rotate(-11 47 75)" />
  </g>,
  // The library shelves.
  <g key="shelves">
    <rect width="100" height="100" fill="#f4e4c8" />
    <rect x="8" y="12" width="84" height="76" rx="2" fill="#8d5a33" />
    {[18, 43, 68].map((y) => (
      <g key={y}>
        <rect x="12" y={y} width="76" height="20" fill="#f7ead2" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect
            key={i}
            x={14 + i * 9}
            y={y + 3 + (i % 3)}
            width="7"
            height={17 - (i % 3)}
            fill={["#2f72e6", "#e8553a", "#ffd166", "#2f9e5b", "#c38bff", "#0b1733"][(i + y) % 6]}
          />
        ))}
      </g>
    ))}
  </g>,
  // Coffee and books on the table.
  <g key="table">
    <rect width="100" height="100" fill="#c98f5c" />
    <path d="M0 30 L100 22 M0 62 L100 56" stroke="#b37a49" strokeWidth="1.5" />
    <rect x="16" y="34" width="44" height="32" rx="2" fill="#fbf7ef" transform="rotate(-8 38 50)" />
    <path d="M38 34 L38 66" stroke="#d7cfc0" strokeWidth="1.2" transform="rotate(-8 38 50)" />
    <circle cx="74" cy="30" r="10" fill="#fff" />
    <circle cx="74" cy="30" r="7" fill="#6b3e1f" />
    <circle cx="70" cy="74" r="10" fill="#fff" />
    <circle cx="70" cy="74" r="7" fill="#7a4626" />
    <rect x="12" y="74" width="30" height="8" rx="1.5" fill="#2f72e6" transform="rotate(6 27 78)" />
  </g>,
  // An evening meeting under the lamps.
  <g key="evening">
    <rect width="100" height="100" fill="#1c2b4d" />
    <circle cx="50" cy="30" r="34" fill="#ffcf73" opacity="0.28" />
    <circle cx="50" cy="30" r="16" fill="#ffd98a" opacity="0.5" />
    <path d="M42 16 h16 l5 12 h-26Z" fill="#ffe2a6" />
    <circle cx="26" cy="76" r="10" fill="#0e1830" />
    <circle cx="50" cy="72" r="11" fill="#0e1830" />
    <circle cx="75" cy="77" r="10" fill="#0e1830" />
    <rect y="86" width="100" height="14" fill="#0e1830" />
  </g>,
];

export function Photo({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {PHOTOS[index % PHOTOS.length]}
    </svg>
  );
}

export function LampArt() {
  return (
    <svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="120" fill="#e7ddcf" />
      <circle cx="210" cy="70" r="60" fill="#f4e3c3" />
      <path d="M180 30 h60 l14 34 h-88Z" fill="#c9a36f" />
      <path d="M210 64 v38" stroke="#8c7a63" strokeWidth="4" />
      <rect x="188" y="100" width="44" height="6" rx="3" fill="#8c7a63" />
      <rect x="40" y="62" width="80" height="44" rx="3" fill="#cfc3b2" />
      <rect x="48" y="54" width="64" height="10" rx="2" fill="#b9ab98" />
    </svg>
  );
}
