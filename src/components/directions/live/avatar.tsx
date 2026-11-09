// The group's avatar: one square picture, kept in the group's own account.
// Every app shows the same picture, cropped one of two ways: a circle (the
// badge, the chat) or a plain square (the calendar, the gallery). Never
// a rounded square, which would read as an app icon.
// When you switch apps it flies from one to the next (see flight.ts), so you
// can watch it go with the group.
//
// The book club's picture is made up for this sketch: a library book with a
// clock on its cover, for a club called Overdue. Plain shapes, so it reads at
// any size, down to the badge's.

import type { CSSProperties } from "react";
import s from "./avatar.module.css";

const CREAM = "#fff4e0";
const INK = "#2a1a3d";

export function BookClubPicture() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="#1f6f63" />
      <rect x="25" y="16" width="52" height="68" rx="4" fill={CREAM} />
      <rect x="21" y="14" width="52" height="68" rx="4" fill="#ff6b4a" />
      <rect x="21" y="14" width="9" height="68" rx="3" fill="#d84a2c" />
      <circle cx="51" cy="46" r="17" fill={CREAM} />
      <path
        d="M51 46V35M51 46l8 6"
        stroke={INK}
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// Corner rounding for each crop, as a share of the width, so it holds at any
// size and can be animated from one crop to the other.
export const CROP = { circle: 50, square: 0 } as const;
export type Crop = keyof typeof CROP;

export function GroupAvatar({
  size,
  crop,
  tilt = 0,
  grey = false,
  className,
  style,
}: {
  size: number | string;
  crop: Crop;
  tilt?: number;
  grey?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      data-avatar=""
      data-radius={CROP[crop]}
      data-tilt={tilt}
      className={`${s.avatar} ${className ?? ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: `${CROP[crop]}%`,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        filter: grey ? "grayscale(1) contrast(0.9)" : undefined,
        ...style,
      }}
    >
      <BookClubPicture />
    </span>
  );
}
