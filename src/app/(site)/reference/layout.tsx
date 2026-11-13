import type { ReactNode } from "react";
import { DocsFrame } from "@/components/docs/DocsFrame";

// The lexicon reference sits in the docs' frame, as their last section.
export default function ReferenceLayout({ children }: { children: ReactNode }) {
  return <DocsFrame>{children}</DocsFrame>;
}
