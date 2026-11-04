"use client";

// Small shared pieces: line icons, avatars, a number that rolls when it
// changes, and the made-up photos.

import { type CSSProperties, useId } from "react";
import b from "./bits.module.css";
import type { Person } from "./store";

const ICONS = {
  exit: (
    <>
      <path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10" />
      <path d="M14.5 8 18.5 12l-4 4M18.5 12H9" />
    </>
  ),
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  send: <path d="M5 12h13M13 6.5 18.5 12 13 17.5" />,
  close: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  pin: (
    <>
      <path d="M9 4.5h6l-1 5 3 3H7l3-3Z" />
      <path d="M12 12.5V19" />
    </>
  ),
  in: (
    <>
      <path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14" />
      <path d="M9.5 8 13.5 12l-4 4M13.5 12H4" />
    </>
  ),
  shield: <path d="M12 3.8 18.5 6v5.3c0 4-2.7 7.2-6.5 8.9-3.8-1.7-6.5-4.9-6.5-8.9V6Z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  apps: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
    </>
  ),
  caret: <path d="m8 10 4 4 4-4" />,
  people: (
    <>
      <circle cx="9" cy="9" r="3" />
      <path d="M3.5 18.5c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
      <path d="M15.5 6.4a3 3 0 0 1 0 5.2M17.5 14.4c1.5.6 2.5 1.9 3 4.1" />
    </>
  ),
  photo: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m4 17 5-4.5 3.5 3 3-2.5L20 17" />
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
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ICONS[name]}
    </svg>
  );
}

// The group's own mark: an open book under a sky.
export function GroupMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span className={`${b.groupMark} ${className ?? ""}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4.5 8.2c2.5-1 5-.8 7.5.9 2.5-1.7 5-1.9 7.5-.9v9.3c-2.5-1-5-.8-7.5.9-2.5-1.7-5-1.9-7.5-.9Z"
          fill="#fff"
          stroke="none"
        />
        <path d="M12 9.1v9.3" stroke="#1d6b3f" strokeWidth="1.2" fill="none" />
      </svg>
    </span>
  );
}

export function Avatar({
  person,
  size = 26,
  ring,
}: {
  person: Person;
  size?: number;
  ring?: string;
}) {
  const style = {
    width: size,
    height: size,
    fontSize: person.you ? size * 0.3 : size * 0.42,
    background: person.you ? undefined : person.color,
    "--ring": ring,
  } as CSSProperties;
  return (
    <span
      className={`${b.avatar} ${person.you ? b.you : ""} ${ring ? b.ringed : ""}`}
      style={style}
      aria-hidden="true"
    >
      {person.you ? "You" : person.name[0]}
    </span>
  );
}

// Re-keyed on every change so the new value rolls in.
export function Num({ value, className }: { value: number; className?: string }) {
  return (
    <span key={value} className={`${b.roll} ${className ?? ""}`}>
      {value.toLocaleString("en-US")}
    </span>
  );
}

const PALETTES = [
  ["#ffd9a8", "#ff8a5c", "#c2412a"],
  ["#d7f0c2", "#62c067", "#1f6b3c"],
  ["#d6e9ff", "#5aa2f5", "#1d4fb8"],
  ["#f1dcff", "#b17ae6", "#5b2a8a"],
  ["#fff0b8", "#f5c13d", "#a8700a"],
  ["#ffdbe4", "#f07a9a", "#9c2f52"],
];

// A small generated picture: sun over hills, a tree, a river, a shelf, a
// picnic blanket or a night sky, depending on the seed.
export function PhotoArt({ seed }: { seed: number }) {
  const id = useId();
  const [light, mid, deep] = PALETTES[(seed * 7 + 3) % PALETTES.length];
  const kind = seed % 6;
  const g = `${id}g`;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${g})`} />
      {kind === 0 && (
        <>
          <circle cx="66" cy="38" r="15" fill="#fff8e6" opacity="0.9" />
          <path d="M0 74 Q 28 52 56 70 T 100 64 V100 H0Z" fill={deep} opacity="0.75" />
          <path d="M0 86 Q 40 70 100 84 V100 H0Z" fill={deep} />
        </>
      )}
      {kind === 1 && (
        <>
          <rect x="47" y="58" width="6" height="30" rx="2" fill={deep} />
          <circle cx="50" cy="44" r="24" fill={deep} opacity="0.85" />
          <circle cx="38" cy="52" r="14" fill={deep} />
          <circle cx="63" cy="50" r="15" fill={deep} opacity="0.92" />
          <rect y="86" width="100" height="14" fill={deep} opacity="0.5" />
        </>
      )}
      {kind === 2 && (
        <>
          <path
            d="M0 50 Q 25 42 50 50 T 100 50"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M0 64 Q 25 56 50 64 T 100 64"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            opacity="0.55"
          />
          <path
            d="M0 78 Q 25 70 50 78 T 100 78"
            stroke={deep}
            strokeWidth="4"
            fill="none"
            opacity="0.6"
          />
          <circle cx="24" cy="24" r="7" fill="#fff" opacity="0.8" />
        </>
      )}
      {kind === 3 && (
        <>
          <rect x="16" y="30" width="11" height="52" rx="2" fill={deep} />
          <rect x="29" y="38" width="9" height="44" rx="2" fill="#fff" opacity="0.85" />
          <rect x="40" y="26" width="13" height="56" rx="2" fill={deep} opacity="0.7" />
          <rect x="55" y="34" width="10" height="48" rx="2" fill="#fff" opacity="0.6" />
          <rect
            x="67"
            y="40"
            width="12"
            height="42"
            rx="2"
            fill={deep}
            opacity="0.9"
            transform="rotate(8 73 61)"
          />
          <rect x="10" y="82" width="80" height="4" rx="2" fill={deep} />
        </>
      )}
      {kind === 4 && (
        <>
          <g opacity="0.55" fill="#fff">
            <rect x="0" y="0" width="20" height="100" />
            <rect x="40" y="0" width="20" height="100" />
            <rect x="80" y="0" width="20" height="100" />
            <rect x="0" y="20" width="100" height="20" opacity="0.7" />
            <rect x="0" y="60" width="100" height="20" opacity="0.7" />
          </g>
          <circle cx="62" cy="58" r="12" fill={deep} />
          <rect x="22" y="46" width="22" height="16" rx="3" fill={deep} opacity="0.8" />
        </>
      )}
      {kind === 5 && (
        <>
          <rect width="100" height="100" fill={deep} opacity="0.55" />
          <circle cx="70" cy="30" r="10" fill="#fffbe8" />
          <circle cx="66" cy="27" r="9" fill={deep} opacity="0.65" />
          <circle cx="22" cy="20" r="1.4" fill="#fff" />
          <circle cx="38" cy="36" r="1" fill="#fff" />
          <circle cx="14" cy="46" r="1.2" fill="#fff" />
          <circle cx="48" cy="16" r="1" fill="#fff" />
          <path d="M0 80 L 22 62 L 40 76 L 62 56 L 100 82 V100 H0Z" fill={deep} />
        </>
      )}
    </svg>
  );
}
