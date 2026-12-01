// Whether this browser has seen Liftoff's box burst, kept in localStorage. The first visit opens
// on the box; later visits open on the sky, with the box already gone. No "use client", so the
// server layout can import seenScript.

// Set to false to play the box on every visit; nothing is then read or stored. To see the box
// again in a browser that has seen it burst, remove "liftoff-seen" from localStorage.
export const REMEMBER = true;

export const SEEN_KEY = "liftoff-seen";
export const SEEN_ATTR = "data-liftoff-seen";

// Inline in the root layout: marks <html> before the first paint, so the shut box doesn't flash
// before hydration. liftoff.module.css and box.module.css read the mark.
export const seenScript = REMEMBER
  ? `try{if(localStorage.getItem("${SEEN_KEY}"))document.documentElement.setAttribute("${SEEN_ATTR}","")}catch(e){}`
  : "";

export function hasSeen(): boolean {
  if (!REMEMBER) return false;
  if (document.documentElement.hasAttribute(SEEN_ATTR)) return true;
  try {
    return Boolean(localStorage.getItem(SEEN_KEY));
  } catch {
    return false;
  }
}

// Marks <html> too, so going back to the landing page without a reload, from
// another page on the site, opens on the sky as well.
export function markSeen() {
  if (!REMEMBER) return;
  document.documentElement.setAttribute(SEEN_ATTR, "");
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage can be blocked. The box bursts again on the next visit.
  }
}
