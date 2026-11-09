// The group's avatar: one square picture, kept in the group's own account.
// Every app shows the same picture, cropped one of two ways: a circle (the
// badge, the chat) or a plain square (the calendar, the gallery). Never
// a rounded square, which would read as an app icon.
// When you switch apps it flies from one to the next (see flight.ts), so you
// can watch it go with the group.
//
// The book club's picture is made up for this sketch: a night owl, drawn as
// plain shapes so it reads at any size, down to the badge's.

import type { CSSProperties } from "react";
import s from "./avatar.module.css";

const NIGHT = "#2b1d5c";
const DUSK = "#46358f";

export function BookClubPicture() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="#ffc53d" />
      <path
        d="M17 100C11 74 12 46 18 25L13 9L35 25C45 22 55 22 65 25L87 9L82 25C88 46 89 74 83 100Z"
        fill={NIGHT}
      />
      <path
        d="M50 38C45 31 38 29 31 30C22 32 17 40 17 50C17 61 26 69 37 69C43 69 48 66 50 62C52 66 57 69 63 69C74 69 83 61 83 50C83 40 78 32 69 30C62 29 55 31 50 38Z"
        fill={DUSK}
      />
      <circle cx="37" cy="50" r="13.5" fill="#fff" />
      <circle cx="63" cy="50" r="13.5" fill="#fff" />
      <circle cx="38.5" cy="51" r="7.5" fill={NIGHT} />
      <circle cx="61.5" cy="51" r="7.5" fill={NIGHT} />
      <circle cx="41" cy="48.5" r="2.4" fill="#fff" />
      <circle cx="64" cy="48.5" r="2.4" fill="#fff" />
      <path d="M45 62H55L50 72Z" fill="#ff6a3d" />
      <path
        d="M33 82l5 5l5-5M45 82l5 5l5-5M57 82l5 5l5-5M39 91l5 5l5-5M51 91l5 5l5-5"
        fill="none"
        stroke={DUSK}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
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
