"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { HoverPrefetchLink } from "@/components/HoverPrefetchLink";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { Menu } from "@/components/site/Menu";
import { prefersReducedMotion } from "@/lib/motion";
import { lastShown } from "./DocArticle";
import s from "./docs.module.css";

// How far in from the column's top and foot a link has to be to count as in
// sight: past the fades there (docs.module.css, under "the side columns' own
// scroll"), with a little to spare.
const CLEAR_TOP = 48;
const CLEAR_BOTTOM = 112;

export interface NavPage {
  title: string;
  href: string;
  /** Its number, as the docs number their pages (src/content/docs.ts). */
  number?: string;
}

export interface NavSection {
  title: string;
  number?: string;
  pages: NavPage[];
}

// A list of pages down the left of the docs' frame: the docs' contents
// (DocsNav.tsx), or the proposal and its lexicons (ProposalNav.tsx). On a
// narrow screen it folds into a bar over the page that says where you are
// and opens the list, its number rolling to the next page's as the title's
// does (DocTitle.tsx). The list unrolls from the bar and rolls back up into
// it, as the phone menu does from the head (Menu.tsx), and rolls up after a
// link in it takes you to another page. `lead` comes first in both, as the
// docs' search box does. Parts and pages show their numbers where they have
// them.
export function ContentsNav({
  sections,
  here,
  label,
  lead,
}: {
  sections: NavSection[];
  /** The page you're on, if it's in the list. */
  here?: NavPage;
  /** What the list is, for the bar when the page isn't in it and for a screen reader. */
  label: string;
  lead?: ReactNode;
}) {
  // The number the bar showed before, when this frame took over from another
  // (DocArticle.tsx). After that, the bar's number keeps track of its own.
  const [from] = useState(() => lastShown()?.number);

  // The page you're on, in sight in the column. A page far down the list
  // opens with the column scrolled to the top, so if its link is out of
  // sight, or under the fade at either edge, the column brings it to the
  // middle: at once when the page loads, smoothly when you move to another.
  const nav = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the page changes
  useEffect(() => {
    const first = !loaded.current;
    loaded.current = true;
    const link = nav.current?.querySelector<HTMLElement>('a[aria-current="page"]');
    const pane = nav.current?.closest<HTMLElement>("[data-scroll]");
    // On a narrow screen the list is in the fold, and the column doesn't scroll.
    if (!link || !pane || !link.offsetParent || pane.scrollHeight <= pane.clientHeight) return;
    const box = pane.getBoundingClientRect();
    const at = link.getBoundingClientRect();
    if (at.top >= box.top + CLEAR_TOP && at.bottom <= box.bottom - CLEAR_BOTTOM) return;
    const still = first || prefersReducedMotion();
    pane.scrollBy({
      top: at.top + at.height / 2 - (box.top + box.height / 2),
      behavior: still ? "instant" : "smooth",
    });
  }, [here?.href]);

  const list = (
    <nav className={s.navList} aria-label={label}>
      {lead}
      {sections.map((section) => (
        <div key={section.title} className={s.navSection}>
          <h2>
            {section.number ? <span className={s.navNo}>{section.number}</span> : null}
            {section.title}
          </h2>
          <ul>
            {section.pages.map((page) => (
              <li key={page.href}>
                <HoverPrefetchLink
                  href={page.href}
                  aria-current={page.href === here?.href ? "page" : undefined}
                  className={page.number ? undefined : s.unnumbered}
                >
                  {page.number ? <span className={s.navNo}>{page.number}</span> : null}
                  <span>{page.title}</span>
                </HoverPrefetchLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <div className={s.nav} ref={nav}>
        {list}
      </div>
      <Menu className={s.fold}>
        <summary>
          <span>
            {here ? (
              <>
                {here.number ? (
                  <RollingNumber className={s.foldNo} value={here.number} from={from} />
                ) : null}
                {here.title}
              </>
            ) : (
              label
            )}
          </span>
          <span className={s.foldHint}>Contents</span>
        </summary>
        {list}
      </Menu>
    </>
  );
}
