import type { ReactNode } from "react";
import { DocsFrame } from "@/components/docs/DocsFrame";

// The docs are MDX pages in this folder. Their order and titles are in
// src/content/docs.ts.
export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsFrame>{children}</DocsFrame>;
}
