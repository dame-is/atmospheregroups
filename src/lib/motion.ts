// Reduced motion. The inline script in the root layout runs before first paint, marks <html> with
// data-motion ("reduce" or "full") from prefers-reduced-motion, and keeps the mark up to date.
// No "use client", so the server layout can import the script.
//
// Styles read the mark with :where(:root[data-motion="reduce"]) and
// :where(:root:not([data-motion="reduce"])), and scripts with prefersReducedMotion() or
// useReducedMotion(). Without scripts there's no mark, and globals.css falls back on the media
// query. The mark stands in for the media query so one place decides, and a motion switch on the
// site would change only this script.

export const MOTION_ATTR = "data-motion";
const QUERY = "(prefers-reduced-motion: reduce)";

export const motionScript = `(function(){var d=document.documentElement,m=matchMedia("${QUERY}");function set(){d.setAttribute("${MOTION_ATTR}",m.matches?"reduce":"full")}set();if(m.addEventListener)m.addEventListener("change",set)})()`;

// Whether to reduce motion, from the mark on <html>, or the browser's setting if the script in
// <head> didn't run.
export function prefersReducedMotion(): boolean {
  const mark = document.documentElement.getAttribute(MOTION_ATTR);
  if (mark) return mark === "reduce";
  return window.matchMedia(QUERY).matches;
}

// Calls `change` whenever the mark changes, which follows the browser's setting. Returns a
// function that stops it.
export function subscribeMotion(change: () => void): () => void {
  const watch = new MutationObserver(change);
  watch.observe(document.documentElement, { attributeFilter: [MOTION_ATTR] });
  return () => watch.disconnect();
}
