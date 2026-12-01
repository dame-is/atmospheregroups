import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DocFoot } from "@/components/docs/DocFoot";
import { DocsFrame } from "@/components/docs/DocsFrame";
import { DocsNav } from "@/components/docs/DocsNav";
import { DOCS_SHOWN } from "@/content/docs";

// The docs are MDX pages in this folder, ordered and titled in src/content/docs.ts. They're
// noindex while DOCS_SHOWN is false.
export const metadata: Metadata = DOCS_SHOWN ? {} : { robots: { index: false, follow: false } };

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <DocsFrame nav={<DocsNav />} foot={<DocFoot />}>
      {children}
    </DocsFrame>
  );
}
