"use client";

import { usePathname } from "next/navigation";
import { ContentsNav, type NavSection } from "@/components/docs/ContentsNav";
import { PUBLISHED_HREF as PUBLISHED } from "@/lib/nav";

// The spec's contents down the left of its pages, from proposalContents in ProposalFrame.tsx.
export function ProposalNav({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  const at = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const pages = sections.flatMap((s) => s.pages);
  // A published schema's own page counts as the list of published lexicons.
  const here =
    pages.find((p) => p.href === at) ??
    pages.find((p) => p.href === PUBLISHED && at.startsWith(PUBLISHED));
  return <ContentsNav sections={sections} here={here} label="The spec" />;
}
