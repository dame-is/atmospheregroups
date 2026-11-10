import type { ReactNode } from "react";
import { BookClubPicture } from "../live/avatar";
import p from "./parts.module.css";
import type { Compare } from "./useCompare";

// Small pieces the sections share: the group's picture, a few line icons, the
// line you drag, and the heading over each chapter.

/** Overdue Book Club's picture, the same one in every app on the page. */
export function Mark({
  crop = "circle",
  grey = false,
  className,
}: {
  crop?: "circle" | "square";
  grey?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`${p.mark} ${className ?? ""}`}
      data-crop={crop}
      data-grey={grey || undefined}
      aria-hidden="true"
    >
      <BookClubPicture />
    </span>
  );
}

const ICONS = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  cross: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  caret: <path d="m7 10 5 5 5-5" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  book: (
    <>
      <path d="M5 5.5h5.5a2 2 0 0 1 2 2V19a2 2 0 0 0-2-1.5H5Z" />
      <path d="M19 5.5h-4.5a2 2 0 0 0-2 2V19a2 2 0 0 1 2-1.5H19Z" />
    </>
  ),
  chat: <path d="M5 6.5h14v9.5h-7.5L7 19.5V16H5Z" />,
  calendar: (
    <>
      <rect x="4.5" y="6" width="15" height="13.5" rx="2.2" />
      <path d="M4.5 10h15M8.5 4v3.5M15.5 4v3.5" />
    </>
  ),
  image: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2.2" />
      <path d="m4.5 16 4.2-4.2 3.8 3.8 2.4-2.4 4.6 4.6" />
    </>
  ),
  host: (
    <>
      <rect x="4.5" y="5" width="15" height="6" rx="1.8" />
      <rect x="4.5" y="13" width="15" height="6" rx="1.8" />
      <path d="M8 8h.01M8 16h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m15.5 15.5 4 4" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 16 }: { name: IconName; size?: number | string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={p.icon}
    >
      {ICONS[name]}
    </svg>
  );
}

/** The line between the two pictures, with the knob you take hold of. */
export function Handle({
  compare,
  label,
  start,
  className,
}: {
  compare: Compare;
  label: string;
  start: number;
  className?: string;
}) {
  return (
    <div
      ref={compare.handle}
      className={`${p.handle} ${className ?? ""}`}
      role="slider"
      tabIndex={0}
      data-handle=""
      aria-label={label}
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={start}
      onKeyDown={compare.onKeyDown}
    >
      <span className={p.knob}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 6.5 3.5 12 9 17.5M15 6.5l5.5 5.5-5.5 5.5" />
        </svg>
      </span>
    </div>
  );
}

/** One of the page's four claims: its heading, a line under it, and the
    thing that shows it. */
export function Chapter({
  id,
  title,
  lede,
  tone,
  children,
}: {
  id: string;
  title: ReactNode;
  lede: ReactNode;
  tone?: "sky" | "paper";
  children: ReactNode;
}) {
  return (
    <section className={p.chapter} data-tone={tone ?? "paper"} aria-labelledby={id}>
      <header className={p.head}>
        <h2 id={id}>{title}</h2>
        <p>{lede}</p>
      </header>
      {children}
    </section>
  );
}
