// Small line icons, drawn on a 24px grid. Decorative unless given a label.

import type { ReactNode } from "react";

const PATHS = {
  book: (
    <>
      <path d="M3.5 5.5c2.8-1.1 5.6-.9 8.5 1 2.9-1.9 5.7-2.1 8.5-1v13c-2.8-1.1-5.6-.9-8.5 1-2.9-1.9-5.7-2.1-8.5-1Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  cup: (
    <>
      <path d="M4.5 9h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z" />
      <path d="M16.5 10.5h1.2a2.3 2.3 0 0 1 0 4.6h-1.5M8.5 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3" />
    </>
  ),
  run: (
    <>
      <circle cx="5" cy="18" r="1.8" />
      <circle cx="19" cy="6" r="1.8" />
      <path d="M6.8 18h4.7a3 3 0 0 0 0-6h-1a3 3 0 0 1 0-6h6.7" />
    </>
  ),
  paw: (
    <g fill="currentColor" stroke="none">
      <ellipse cx="12" cy="15.5" rx="4.4" ry="3.6" />
      <circle cx="6.4" cy="10.4" r="1.9" />
      <circle cx="9.6" cy="6.6" r="1.9" />
      <circle cx="14.4" cy="6.6" r="1.9" />
      <circle cx="17.6" cy="10.4" r="1.9" />
    </g>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  photo: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m4 17 5-4.5 3.5 3 3-2.5L20 17" />
    </>
  ),
  chat: (
    <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5Z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19c.6-3.2 2.7-5 5.5-5s4.9 1.8 5.5 5" />
      <circle cx="16.5" cy="9.5" r="2.4" />
      <path d="M15.5 14.2c2.4-.3 4.3 1.2 5 4.3" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="12" r="3.8" />
      <path d="M11.8 12H20.5M17 12v3M20 12v2.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  move: <path d="M4 12h15M14 7l5 5-5 5" />,
  code: <path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" />,
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <g fill="currentColor" stroke="none">
        <circle cx="8.6" cy="8.6" r="1.35" />
        <circle cx="15.4" cy="8.6" r="1.35" />
        <circle cx="12" cy="12" r="1.35" />
        <circle cx="8.6" cy="15.4" r="1.35" />
        <circle cx="15.4" cy="15.4" r="1.35" />
      </g>
    </>
  ),
  shuffle: (
    <path d="M4 7.5h3.2c4.6 0 5 9 9.6 9H20M17.5 14l2.5 2.5-2.5 2.5M4 16.5h3.2c1.7 0 2.7-1.2 3.4-2.6M13.4 10.1c.7-1.4 1.7-2.6 3.4-2.6H20M17.5 5l2.5 2.5L17.5 10" />
  ),
  undo: <path d="M9 14.5 4.5 10 9 5.5M4.5 10h9a5.5 5.5 0 0 1 0 11H11" />,
  redo: <path d="m15 14.5 4.5-4.5L15 5.5M19.5 10h-9a5.5 5.5 0 0 0 0 11H13" />,
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" />,
  link: (
    <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M13.5 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" />
  ),
  pin: <path d="M9 4h6l-1 5.5 3 3H7l3-3ZM12 12.5V20" />,
  crop: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <circle cx="12" cy="12" r="6" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 20,
  label,
}: {
  name: IconName;
  size?: number;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {PATHS[name]}
    </svg>
  );
}
