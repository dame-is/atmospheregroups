"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { HoverPrefetchLink } from "@/components/HoverPrefetchLink";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { Menu } from "@/components/site/Menu";
import { prefersReducedMotion } from "@/lib/motion";
import { lastShown } from "./DocArticle";
import s from "./docs.module.css";

// Pixels a link must sit inside the column's top and bottom to count as visible: the edge fades
// in docs.module.css (--fade-top, --fade-bottom) plus a little margin.
const CLEAR_TOP = 48;
const CLEAR_BOTTOM = 112;

export interface NavPage {
  title: string;
  href: string;
  /** The page's number in the docs, like "2.1". */
  number?: string;
}

export interface NavSection {
  title: string;
  number?: string;
  pages: NavPage[];
}

// The page list down the left of the docs frame, for DocsNav and ProposalNav. On a narrow screen
// it folds into a bar (Menu) that names the current page, its number rolling like DocTitle's.
// `lead`, such as the docs' search box, comes first in both.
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
  // The previous frame's number, for the bar's first roll when this frame replaces another.
  const [from] = useState(() => lastShown()?.number);

  // Scrolls the current page's link to the column's middle when it's hidden or under a fade:
  // instantly on first load or with reduced motion, smoothly on later page changes.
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
