// Less motion, when the reader's browser or system asks for it
// (prefers-reduced-motion).
//
// The inline script in the root layout runs before the first paint and marks
// <html> with data-motion, "reduce" or "full", from that setting, and keeps
// the mark up to date if the setting changes while the page is open.
// Everything else goes by the mark: the styles with
// :where(:root[data-motion="reduce"]) and
// :where(:root:not([data-motion="reduce"])) where they'd have used the media
// query, and the scripts with prefersReducedMotion() below, or
// useReducedMotion() (src/components/motion/useReducedMotion.ts) for a part
// that sets itself up by it. Without scripts there's no mark, and globals.css
// falls back on the media query.
//
// The mark stands in for the media query so that one place decides: if the
// site has a switch of its own again, as it did for a while beside day and
// night, only this script and the switch need to change. Nothing reads the
// choice that switch kept in localStorage any more.
//
// The directions and the first pass, kept for reference, still go by the
// media query alone.
//
// No "use client", so the server layout can import the script.

export const MOTION_ATTR = "data-motion";
const QUERY = "(prefers-reduced-motion: reduce)";

export const motionScript = `(function(){var d=document.documentElement,m=matchMedia("${QUERY}");function set(){d.setAttribute("${MOTION_ATTR}",m.matches?"reduce":"full")}set();if(m.addEventListener)m.addEventListener("change",set)})()`;

// Whether to keep things still, as the mark on <html> has it. If the script
// in <head> didn't run, the browser's setting.
export function prefersReducedMotion(): boolean {
  const mark = document.documentElement.getAttribute(MOTION_ATTR);
  if (mark) return mark === "reduce";
  return window.matchMedia(QUERY).matches;
}

// Calls `change` whenever the mark changes, when the browser's setting does.
// Returns what stops it.
export function subscribeMotion(change: () => void): () => void {
  const watch = new MutationObserver(change);
  watch.observe(document.documentElement, { attributeFilter: [MOTION_ATTR] });
  return () => watch.disconnect();
}
