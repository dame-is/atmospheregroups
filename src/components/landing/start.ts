// When a part of the landing page starts to play as it's scrolled to: once it covers a third of
// the screen, or a third of itself if it's shorter than the screen.

// Well under a half: at 0.6 a part on a phone sits blank while it already fills half the screen.
export const START = 1 / 3;

// IntersectionObserver reports the visible share of the part, not of the screen, so a part
// taller than the screen needs a smaller share. These are the thresholds to watch.
export const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

// How much of `el` has to be on screen for it to start, as a share of `el`.
// A little under, as the browser's ratios run a hair short.
export function startShare(el: HTMLElement): number {
  const tall = Math.max(1, el.offsetHeight);
  return Math.min(START, (START * window.innerHeight) / tall) - 0.01;
}
