// The group's avatar: one square picture, kept in the group's own account.
// Every app shows the same picture, cropped one of two ways: a circle (the
// badge, the chat) or a plain square (the group's site, the gallery). Never
// a rounded square, which would read as an app icon.
// When you switch apps it flies from one to the next (see flight.ts), so you
// can watch it go with the group.
//
// The Lexicon Club's picture is made up for this sketch: a big opening
// quote mark over lines of text, for a club about reading and writing. It's
// kept as plain paths; the quote mark is DM Serif Display (SIL Open Font
// License), outlined so the picture needs no web font.

import type { CSSProperties } from "react";
import s from "./avatar.module.css";

const QUOTE =
  "M37.36 57Q32.75 57 29.95 53.7Q27.15 50.4 27.15 45.04Q27.15 38.07 31.26 32.03Q35.37 25.99 41.47 23L42.22 24.49Q39.6 26.49 37.61 29.6Q35.62 32.71 34.74 37.32L37.36 37.95Q41.72 38.94 44.15 41.62Q46.58 44.3 46.58 48.03Q46.58 52.02 43.9 54.51Q41.22 57 37.36 57ZM63.64 57Q59.03 57 56.23 53.7Q53.42 50.4 53.42 45.04Q53.42 38.07 57.53 32.03Q61.64 25.99 67.75 23L68.49 24.49Q65.88 26.49 63.89 29.6Q61.89 32.71 61.02 37.32L63.64 37.95Q68 38.94 70.42 41.62Q72.85 44.3 72.85 48.03Q72.85 52.02 70.18 54.51Q67.5 57 63.64 57Z";

export function GroupPicture() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="#c23b2e" />
      <path d={QUOTE} fill="#fff3e0" />
      <path
        d="M27 63H73M27 72H73M27 81H58"
        stroke="#fff3e0"
        strokeWidth="3.4"
        strokeLinecap="round"
        opacity="0.9"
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
      <GroupPicture />
    </span>
  );
}
