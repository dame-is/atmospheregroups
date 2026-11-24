"use client";

import { usePathname } from "next/navigation";
import { DOC_PAGES, DOCS, findDoc } from "@/content/docs";
import { ContentsNav, type NavSection } from "./ContentsNav";
import { DocsSearch } from "./DocsSearch";

// The docs' parts and pages, each with its number (src/content/docs.ts).
const SECTIONS: NavSection[] = DOCS.map((section, i) => ({
  title: section.title,
  number: `${i + 1}`,
  pages: section.pages.map((page, j) => ({ ...page, number: `${i + 1}.${j + 1}` })),
}));

// The docs' contents, down the left on a wide screen and folded into a bar
// over the page on a narrow one (ContentsNav.tsx), with the search box at
// their head.
export function DocsNav() {
  const pathname = usePathname();
  // A lexicon's own page counts as being in the list of them.
  const here =
    findDoc(pathname)?.page ??
    (pathname.startsWith("/reference/lexicons/")
      ? DOC_PAGES.find((p) => p.href === "/reference/lexicons/")
      : undefined);

  return <ContentsNav sections={SECTIONS} here={here} label="Docs" lead={<DocsSearch />} />;
}
