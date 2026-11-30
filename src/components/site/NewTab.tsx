// Links to the forum, where the standard is talked over, open in a new tab,
// so the page you were reading stays open behind it: Discuss in the running
// heads (`newTab` in MAIN_LINKS, src/lib/nav.ts), the forum in the foot and
// the one on the projects page. Spread NEW_TAB onto the link and put
// NewTabNote inside it, which tells a screen reader the link opens a tab.
export const NEW_TAB = { target: "_blank", rel: "noopener" } as const;

export function NewTabNote() {
  return <span className="visually-hidden"> (opens in a new tab)</span>;
}
