// When a part of the landing page starts to play as it's scrolled to: once
// it covers a third of the screen, or a third of itself if it's shorter than
// the screen. Until 2026-11-25 it waited for most of it (0.6), which on a
// phone left a part sitting blank while it filled half the screen.
//
// IntersectionObserver gives how much of the part is on screen as a share of
// the part, so a part taller than the screen needs a smaller share. These
// are the thresholds to watch, and the share to start at.

export const START = 1 / 3;

export const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

// How much of `el` has to be on screen for it to start, as a share of `el`.
// A little under, as the browser's ratios run a hair short.
export function startShare(el: HTMLElement): number {
  const tall = Math.max(1, el.offsetHeight);
  return Math.min(START, (START * window.innerHeight) / tall) - 0.01;
}
