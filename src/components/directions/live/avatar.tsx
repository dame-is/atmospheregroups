// The group's avatar: one square picture, kept in the group's own account.
// Every app shows the same picture, cropped one of two ways: a circle (the
// badge, the chat) or a plain square (the group's site, the gallery). Never
// a rounded square, which would read as an app icon.
// When you switch apps it flies from one to the next (see flight.ts), so you
// can watch it go with the group.
//
// The book club's picture is made up for this sketch and kept as plain
// paths. The letters are Fraunces Black (SIL Open Font License),
// outlined so the picture needs no web font.

import type { CSSProperties } from "react";
import s from "./avatar.module.css";

const RAYS =
  "M50 50L140 50L137.74 70.03ZM50 50L131.09 89.05L120.36 106.11ZM50 50L106.11 120.36L89.05 131.09ZM50 50L70.03 137.74L50 140ZM50 50L29.97 137.74L10.95 131.09ZM50 50L-6.11 120.36L-20.36 106.11ZM50 50L-31.09 89.05L-37.74 70.03ZM50 50L-40 50L-37.74 29.97ZM50 50L-31.09 10.95L-20.36 -6.11ZM50 50L-6.11 -20.36L10.95 -31.09ZM50 50L29.97 -37.74L50 -40ZM50 50L70.03 -37.74L89.05 -31.09ZM50 50L106.11 -20.36L120.36 -6.11ZM50 50L131.09 10.95L137.74 29.97Z";

const BURST =
  "M54.48 7.39L60.42 16.45L70.44 12.35L72.46 22.99L83.29 23.04L81.09 33.64L91.08 37.83L84.98 46.79L92.61 54.48L83.55 60.42L87.65 70.44L77.01 72.46L76.96 83.29L66.36 81.09L62.17 91.08L53.21 84.98L45.52 92.61L39.58 83.55L29.56 87.65L27.54 77.01L16.71 76.96L18.91 66.36L8.92 62.17L15.02 53.21L7.39 45.52L16.45 39.58L12.35 29.56L22.99 27.54L23.04 16.71L33.64 18.91L37.83 8.92L46.79 15.02Z";

const LETTERS =
  "M31.72 46.09V62.83Q31.72 63.77 31.87 64.15Q32.01 64.53 32.37 64.73L32.85 64.99Q33.64 65.42 33.64 66.26Q33.64 67.77 31.84 67.77H21.17Q20.24 67.77 19.82 67.4Q19.4 67.03 19.4 66.36Q19.4 65.9 19.64 65.54Q19.88 65.18 20.4 64.97L20.95 64.73Q21.31 64.56 21.46 64.16Q21.6 63.77 21.6 62.83V51.39Q21.6 50.65 21.4 50.34Q21.19 50.02 20.79 49.9L20.26 49.74Q19.76 49.57 19.53 49.27Q19.3 48.97 19.3 48.49Q19.3 47.94 19.61 47.6Q19.92 47.27 20.76 46.95L26.18 44.87Q27.38 44.41 28.13 44.2Q28.87 43.98 29.57 43.98Q30.62 43.98 31.17 44.58Q31.72 45.18 31.72 46.09ZM30.86 51.94 29.45 50.43 30.19 49.76Q33.55 46.64 35.93 45.31Q38.32 43.98 40.33 43.98Q43.43 43.98 45.18 46.09Q46.93 48.2 47.24 51.58L48.35 62.83Q48.44 63.77 48.54 64.16Q48.63 64.56 48.97 64.73L49.52 64.97Q50.05 65.18 50.29 65.54Q50.53 65.9 50.53 66.36Q50.53 67.03 50.11 67.4Q49.69 67.77 48.75 67.77H37.96Q36.16 67.77 36.16 66.26Q36.16 65.42 36.95 64.99L37.43 64.73Q37.79 64.53 37.98 64.15Q38.18 63.77 38.08 62.83L37.17 53.02Q37.02 51.49 36.44 50.73Q35.85 49.98 34.65 49.98Q33.91 49.98 33.13 50.3Q32.35 50.62 31.7 51.18ZM63.77 33.67V66.02L59.69 67.36Q57.7 68.01 56.91 68.2Q56.12 68.4 55.42 68.4Q54.63 68.4 54.14 67.95Q53.65 67.51 53.65 66.65V38.99Q53.65 38.22 53.44 37.91Q53.24 37.6 52.83 37.48L52.3 37.31Q51.8 37.14 51.58 36.84Q51.37 36.54 51.37 36.07Q51.37 35.51 51.67 35.18Q51.97 34.84 52.81 34.53L58.23 32.44Q59.5 31.96 60.23 31.76Q60.96 31.56 61.51 31.56Q62.64 31.56 63.2 32.16Q63.77 32.76 63.77 33.67ZM62.02 52.69 60.34 51.08Q62.38 47.77 64.92 45.87Q67.46 43.98 70.75 43.98Q73.6 43.98 75.84 45.44Q78.09 46.91 79.39 49.47Q80.7 52.04 80.7 55.42Q80.7 59.33 79.11 62.26Q77.51 65.18 74.74 66.81Q71.97 68.44 68.47 68.44Q65.59 68.44 63.44 67.22Q61.3 66 59.74 63.5L62.3 61.78Q63.38 63.34 64.35 63.99Q65.33 64.65 66.48 64.65Q67.6 64.65 68.46 63.84Q69.31 63.02 69.78 61.21Q70.24 59.4 70.24 56.45Q70.24 53.74 69.75 52.09Q69.26 50.43 68.42 49.66Q67.58 48.9 66.5 48.9Q65.18 48.9 64.08 49.8Q62.98 50.7 62.02 52.69Z";

export function BookClubPicture() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="#ff4f9a" />
      <path d={RAYS} fill="#ff6eac" />
      <path d={BURST} fill="#ffe14d" />
      <path d={LETTERS} fill="#ff4f9a" transform="translate(2.58 2.58)" />
      <path d={LETTERS} fill="#2b0b3f" />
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
