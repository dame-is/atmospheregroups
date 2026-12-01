import { site } from "@/lib/site";

// Links off the site open in a new tab. Spread newTab(href) onto any link that might leave the
// site: an external one gets target, rel and aria-describedby pointing at NewTabNote, which the
// root layout renders once per page, hidden, so the link's own text stays as it is.
const NOTE_ID = "new-tab-note";

const NEW_TAB = { target: "_blank", rel: "noopener", "aria-describedby": NOTE_ID } as const;

// True for an absolute or protocol-relative URL whose host isn't the site's own.
export function isExternal(href: string) {
  if (!/^(https?:)?\/\//i.test(href)) return false;
  const host = new URL(href, `https://${site.domain}`).hostname.replace(/^www\./, "");
  return host !== site.domain;
}

export function newTab(href: string) {
  return isExternal(href) ? NEW_TAB : {};
}

// href and the new-tab props together, for <a {...out(address)}>.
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
