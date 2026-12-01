"use client";

import { type ComponentProps, type CSSProperties, useState } from "react";
import s from "./rolling-number.module.css";

// A section number that rolls like a counter: each changed digit slides out as the new one slides
// in, staggered from the left, up for a later number and down for an earlier one. It rolls when
// `value` changes, or once on mount when given `from`. The old digits stay, aria-hidden.

interface Cell {
  to: string;
  from?: string;
}

// Lines the two numbers up part by part. A part that changes length (9 to 10) rolls whole;
// otherwise only the digits that differ roll.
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

// 1 for a later number, -1 for an earlier one.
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
  // Each new roll gets a fresh `turn` for its keys, so the digits remount and their animation
  // restarts.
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
