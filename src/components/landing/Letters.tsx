import type { CSSProperties } from "react";

// One span per letter, so CSS can give each letter its own axes and timing.
// --i is the letter's index (offset by `from`), --d its distance from the
// middle of the word (0 in the middle, 1 at the ends). Put these inside an
// aria-hidden element and give the plain text to assistive tech separately.
export function Letters({
  text,
  className,
  from = 0,
}: {
  text: string;
  className?: string;
  from?: number;
}) {
  const chars = [...text];
  const mid = (chars.length - 1) / 2;
  return chars.map((ch, i) => {
    const style = {
      "--i": from + i,
      "--d": mid ? Math.abs(i - mid) / mid : 0,
    } as CSSProperties;
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, letters never reorder
      <span key={i} className={className} style={style}>
        {ch === " " ? " " : ch}
      </span>
    );
  });
}
