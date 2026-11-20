"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { DOC_PAGES, DOCS, findDoc } from "@/content/docs";
import { lastShown } from "./DocArticle";
import { DocsSearch } from "./DocsSearch";
import s from "./docs.module.css";

// How far in from the column's top and foot a link has to be to count as in
// sight: past the fades there (docs.module.css, under "the side columns' own
// scroll"), with a little to spare.
const CLEAR_TOP = 48;
const CLEAR_BOTTOM = 112;

// The docs' contents, down the left on a wide screen. On a narrow one it
// folds into a bar over the page that says where you are and opens the list,
// its number rolling to the next page's as the title's does (DocTitle.tsx).
// The search box leads the list in both. Each part and page carries its
// number (src/content/docs.ts).
export function DocsNav() {
  const pathname = usePathname();
  const fold = useRef<HTMLDetailsElement>(null);
  // A lexicon's own page counts as being in the list of them.
  const here =
    findDoc(pathname)?.page ??
    (pathname.startsWith("/reference/lexicons/")
      ? DOC_PAGES.find((p) => p.href === "/reference/lexicons/")
      : undefined);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change
  useEffect(() => {
    if (fold.current) fold.current.open = false;
  }, [pathname]);

  // The number the bar showed before, when this frame took over from another
  // (DocArticle.tsx). After that, the bar's number keeps track of its own.
  const [from] = useState(() => lastShown()?.number);

  // The page you're on, in sight in the column. A page far down the list
  // opens with the column scrolled to the top, so if its link is out of
  // sight, or under the fade at either edge, the column brings it to the
  // middle: at once when the page loads, smoothly when you move to another.
  const nav = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change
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
    const still = first || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pane.scrollBy({
      top: at.top + at.height / 2 - (box.top + box.height / 2),
      behavior: still ? "instant" : "smooth",
    });
  }, [pathname]);

  const list = (
    <nav className={s.navList} aria-label="Docs">
      <DocsSearch />
      {DOCS.map((section, i) => (
        <div key={section.title} className={s.navSection}>
          <h2>
            <span className={s.navNo}>{i + 1}</span>
            {section.title}
          </h2>
          <ul>
            {section.pages.map((page, j) => (
              <li key={page.href}>
                <Link href={page.href} aria-current={page.href === here?.href ? "page" : undefined}>
                  <span className={s.navNo}>{`${i + 1}.${j + 1}`}</span>
                  <span>{page.title}</span>
                </Link>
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
      <details className={s.fold} ref={fold}>
        <summary>
          <span>
            {here ? (
              <>
                <RollingNumber className={s.foldNo} value={here.number} from={from} />
                {here.title}
              </>
            ) : (
              "Docs"
            )}
          </span>
          <span className={s.foldHint}>Contents</span>
        </summary>
        {list}
      </details>
    </>
  );
}
