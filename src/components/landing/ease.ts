// Small helpers for the landing page's timelines, each taking a progress
// from 0 to 1.

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Where `p` is between `a` and `b`, from 0 to 1. */
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
