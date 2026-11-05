"use client";

// The group's mark: its own square picture, made in the mark studio and kept
// in its account. Every app shows the same picture, cropped its own way: a
// circle in the chat, a rounded square on the group's site, sharp corners in
// the gallery. When you switch apps it flies from one to the next (see
// flight.ts), so you can watch it go with the group.

import type { CSSProperties } from "react";
import { Mark } from "@/components/mark/Mark";
import s from "./mark.module.css";
import { GROUP } from "./store";

// Corner rounding for each crop, as a share of the mark's width, so it holds
// at any size and can be animated from one to another.
export const CROP = { circle: 50, round: 24, soft: 13, square: 0 } as const;
export type Crop = keyof typeof CROP;

export function GroupMark({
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
      data-mark=""
      data-radius={CROP[crop]}
      data-tilt={tilt}
      className={`${s.mark} ${className ?? ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: `${CROP[crop]}%`,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        filter: grey ? "grayscale(1) contrast(0.9)" : undefined,
        ...style,
      }}
    >
      <Mark spec={GROUP.mark} />
    </span>
  );
}
