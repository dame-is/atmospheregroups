"use client";

import { usePathname } from "next/navigation";
import { DOC_PAGES, DOCS, findDoc } from "@/content/docs";
import { ContentsNav, type NavSection } from "./ContentsNav";
import { DocsSearch } from "./DocsSearch";

// The docs' parts and pages, numbered the same way as DOC_PAGES.
const SECTIONS: NavSection[] = DOCS.map((section, i) => ({
  title: section.title,
  number: `${i + 1}`,
  pages: section.pages.map((page, j) => ({ ...page, number: `${i + 1}.${j + 1}` })),
}));

// The docs' contents, with the search box first.
export function DocsNav() {
  const pathname = usePathname();
  // Not reached: pages under /reference/lexicons/ render ProposalNav, not this.
  const here =
    findDoc(pathname)?.page ??
    (pathname.startsWith("/reference/lexicons/")
      ? DOC_PAGES.find((p) => p.href === "/reference/lexicons/")
      : undefined);

  return <ContentsNav sections={SECTIONS} here={here} label="Docs" lead={<DocsSearch />} />;
}
