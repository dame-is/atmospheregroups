// Whether this browser has seen Liftoff's box burst. The first time someone
// comes to the landing page it opens on the box, which plays on its own until
// it bursts. Every time after that it opens on the sky and the field, with the
// box already gone and the clouds rising out of where it was.
//
// Kept in localStorage. The root layout's inline script reads it before the
// first paint and marks <html>, so the shut box doesn't show for a moment
// before the script gets going; liftoff.module.css and box.module.css read
// the mark. No "use client", so the server layout can import the script.

// On. It was off while the site was being worked on, so the box played on
// every visit; set it to false to have that again, and nothing is read or
// stored. To see the box again in a browser that has seen it burst, remove
// "liftoff-seen" from the site's localStorage.
export const REMEMBER = true;

export const SEEN_KEY = "liftoff-seen";
export const SEEN_ATTR = "data-liftoff-seen";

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
