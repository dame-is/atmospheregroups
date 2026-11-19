"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { findDoc } from "@/content/docs";

// The article of a docs page, carrying the page's number (src/content/docs.ts)
// for the prose styles to set before its title and its sections' headings.
// A page that isn't in the docs' list, like a lexicon's own page, has none.
export function DocArticle({ className, children }: { className: string; children: ReactNode }) {
  const number = findDoc(usePathname())?.page.number;
  return (
    <article
      className={className}
      data-doc
      data-pagefind-body
      data-number={number}
      style={number ? ({ "--doc-number": `"${number}"` } as CSSProperties) : undefined}
    >
      {children}
    </article>
  );
}
