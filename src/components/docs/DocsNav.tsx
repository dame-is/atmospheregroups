"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { DOC_PAGES, DOCS, findDoc } from "@/content/docs";
import { DocsSearch } from "./DocsSearch";
import s from "./docs.module.css";

// The docs' contents, down the left on a wide screen. On a narrow one it
// folds into a bar over the page that says where you are and opens the list.
// The search box leads the list in both.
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

  const list = (
    <nav className={s.navList} aria-label="Docs">
      <DocsSearch />
      {DOCS.map((section) => (
        <div key={section.title} className={s.navSection}>
          <h2>{section.title}</h2>
          <ul>
            {section.pages.map((page) => (
              <li key={page.href}>
                <Link href={page.href} aria-current={page.href === here?.href ? "page" : undefined}>
                  {page.title}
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
      <div className={s.nav}>{list}</div>
      <details className={s.fold} ref={fold}>
        <summary>
          <span>{here ? here.title : "Docs"}</span>
          <span className={s.foldHint}>Contents</span>
        </summary>
        {list}
      </details>
    </>
  );
}
