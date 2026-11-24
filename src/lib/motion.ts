// Less motion. A reader can ask for it in two ways: their browser's or their
// system's setting (prefers-reduced-motion), or the switch in the running head
// (src/components/site/MotionToggle.tsx). The switch starts at the browser's
// setting. A choice that differs from it is kept in localStorage; one that
// matches it is forgotten, so the site follows the device again.
//
// The inline script in the root layout runs before the first paint and marks
// <html> with data-motion, "reduce" or "full", from the kept choice or else
// the browser's setting. It keeps the mark up to date when the setting
// changes, or the choice changes in another tab. Everything else goes by the
// mark: the styles with :where(:root[data-motion="reduce"]) and
// :where(:root:not([data-motion="reduce"])) where they'd have used the media
// query, and the scripts with prefersReducedMotion() below, or
// useReducedMotion() (src/components/motion/useReducedMotion.ts) for a part
// that sets itself up by it. Without scripts there's no mark, and globals.css
// falls back on the browser's setting.
//
// The directions and the first pass, kept for reference, still go by the
// media query alone.
//
// No "use client", so the server layout can import the script.

export const MOTION_KEY = "motion";
export const MOTION_ATTR = "data-motion";
const QUERY = "(prefers-reduced-motion: reduce)";

export const motionScript = `(function(){var d=document.documentElement,m=matchMedia("${QUERY}");function set(){var c=null;try{c=localStorage.getItem("${MOTION_KEY}")}catch(e){}d.setAttribute("${MOTION_ATTR}",c==="reduce"||c==="full"?c:m.matches?"reduce":"full")}set();if(m.addEventListener)m.addEventListener("change",set);addEventListener("storage",function(e){if(e.key==="${MOTION_KEY}"||e.key===null)set()})})()`;

// Whether to keep things still, as the mark on <html> has it. If the script
// in <head> didn't run, the browser's setting.
export function prefersReducedMotion(): boolean {
  const mark = document.documentElement.getAttribute(MOTION_ATTR);
  if (mark) return mark === "reduce";
  return window.matchMedia(QUERY).matches;
}

// Calls `change` whenever the mark changes, from the switch on this page,
// another tab or the browser's setting. Returns what stops it.
export function subscribeMotion(change: () => void): () => void {
  const watch = new MutationObserver(change);
  watch.observe(document.documentElement, { attributeFilter: [MOTION_ATTR] });
  return () => watch.disconnect();
}

// The reader's choice, from the switch.
export function chooseMotion(reduce: boolean) {
  const device = window.matchMedia(QUERY).matches;
  document.documentElement.setAttribute(MOTION_ATTR, reduce ? "reduce" : "full");
  try {
    if (reduce === device) localStorage.removeItem(MOTION_KEY);
    else localStorage.setItem(MOTION_KEY, reduce ? "reduce" : "full");
  } catch {
    // Storage can be blocked. The choice still holds for this page view.
  }
}
