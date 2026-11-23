"use client";

import { type ComponentProps, type CSSProperties, useState } from "react";
import s from "./rolling-number.module.css";

// A section number that rolls to a new one, the way a counter turns: each
// digit that changes slides out of its slot and the new one slides in behind
// it, a digit at a time from the left. Going on to a later number they roll
// up, going back to an earlier one they roll down. Digits that stay the same,
// and the points between the parts, stay put.
//
// It rolls when `value` changes, or once as it first appears if it's given
// the number it's coming `from`. The old digits stay behind, hidden, so a
// screen reader and a copy only ever meet the new number. Nothing moves with
// reduced motion.

interface Cell {
  to: string;
  from?: string;
}

// Lines the two numbers up part by part. A part that changes length (9 to
// 10) rolls whole; in one that doesn't, only the digits that differ roll.
function cells(from: string | undefined, to: string): Cell[] {
  if (from === undefined || from === to) return [{ to }];
  const a = from.split(".");
  const b = to.split(".");
  if (a.length !== b.length) return [{ from, to }];
  return b.flatMap((part, i) => {
    const was = a[i];
    const dot: Cell[] = i ? [{ to: "." }] : [];
    if (was === part) return [...dot, { to: part }];
    if (was.length !== part.length) return [...dot, { from: was, to: part }];
    return [
      ...dot,
      ...[...part].map((d, j) => (d === was[j] ? { to: d } : { from: was[j], to: d })),
    ];
  });
}

// Which way the reader went: 1 on to a later number, -1 back to an earlier one.
function direction(from: string, to: string) {
  const a = from.split(".").map(Number);
  const b = to.split(".").map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (b[i] ?? -1) - (a[i] ?? -1);
    if (d) return Math.sign(d);
  }
  return 1;
}

export function RollingNumber({
  value,
  from,
  className,
  ...props
}: Omit<ComponentProps<"span">, "children"> & { value: string; from?: string }) {
  // The roll in play: what it's going to, and from. Each new one gets a turn
  // of its own, so its digits are new elements and their animation starts over.
  const [roll, setRoll] = useState({ value, from, turn: 0 });
  if (roll.value !== value) setRoll({ value, from: roll.value, turn: roll.turn + 1 });

  const list = cells(roll.from, roll.value);
  const up = roll.from === undefined || direction(roll.from, roll.value) > 0;
  let rolling = 0;

  return (
    <span {...props} className={`${s.number} ${className ?? ""}`} data-up={up ? "" : undefined}>
      {list.map((cell, i) => {
        const key = `${roll.turn}-${i}`;
        if (cell.from === undefined) return <span key={key}>{cell.to}</span>;
        return (
          <span key={key} className={s.slot} style={{ "--n": rolling++ } as CSSProperties}>
            <span className={s.old} aria-hidden="true">
              {cell.from}
            </span>
            <span className={s.new}>{cell.to}</span>
          </span>
        );
      })}
    </span>
  );
}
