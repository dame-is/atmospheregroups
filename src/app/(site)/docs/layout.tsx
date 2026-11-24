import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DocsFrame } from "@/components/docs/DocsFrame";
import { DOCS_SHOWN } from "@/content/docs";

// The docs are MDX pages in this folder. Their order and titles are in
// src/content/docs.ts. They aren't part of the launch (DOCS_SHOWN there), so
// for now they're noindex.
export const metadata: Metadata = DOCS_SHOWN ? {} : { robots: { index: false, follow: false } };

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsFrame>{children}</DocsFrame>;
}
