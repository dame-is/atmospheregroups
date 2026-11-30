import { site } from "@/lib/site";

// Links that leave the site open in a new tab, so the page you were reading
// stays open behind it. Spread newTab(href) onto any link that might go to
// another site: one that does gets a new tab and a description that says so,
// and one on this site gets nothing. The description is NewTabNote, which the
// root layout puts on every page once, hidden, so a link's own words stay as
// they are and nothing is added inside it.
const NOTE_ID = "new-tab-note";

const NEW_TAB = { target: "_blank", rel: "noopener", "aria-describedby": NOTE_ID } as const;

// Whether an address is on another site: a full address, or one starting
// with //, whose host isn't the site's own. Paths and #ids are this site's.
export function isExternal(href: string) {
  if (!/^(https?:)?\/\//i.test(href)) return false;
  const host = new URL(href, `https://${site.domain}`).hostname.replace(/^www\./, "");
  return host !== site.domain;
}

export function newTab(href: string) {
  return isExternal(href) ? NEW_TAB : {};
}

// The address and the new tab together, for a link written out in place:
// <a {...out(address)}>.
export function out(href: string) {
  return { href, ...newTab(href) };
}

export function NewTabNote() {
  return (
    <span id={NOTE_ID} hidden>
      Opens in a new tab
    </span>
  );
}
