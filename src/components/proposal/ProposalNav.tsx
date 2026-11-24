"use client";

import { usePathname } from "next/navigation";
import { ContentsNav, type NavSection } from "@/components/docs/ContentsNav";

// The proposal's contents down the left of its pages: its text, then its
// lexicons by kind (ProposalFrame.tsx makes the list). Folded into a bar over
// the page on a narrow screen, as the docs' contents are.
export function ProposalNav({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  const at = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const here = sections.flatMap((s) => s.pages).find((p) => p.href === at);
  return <ContentsNav sections={sections} here={here} label="The proposal" />;
}
