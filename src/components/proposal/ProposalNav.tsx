"use client";

import { usePathname } from "next/navigation";
import { ContentsNav, type NavSection } from "@/components/docs/ContentsNav";
import { PUBLISHED_HREF as PUBLISHED } from "@/lib/nav";


// The spec's contents down the left of its pages: its text, then its
// lexicons by kind, then the published ones (ProposalFrame.tsx makes the
// list). Folded into a bar over the page on a narrow screen, as the docs'
// contents are. A published schema's own page counts as being in the list of
// them.
export function ProposalNav({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  const at = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const pages = sections.flatMap((s) => s.pages);
  const here =
    pages.find((p) => p.href === at) ??
    pages.find((p) => p.href === PUBLISHED && at.startsWith(PUBLISHED));
  return <ContentsNav sections={sections} here={here} label="The spec" />;
}
