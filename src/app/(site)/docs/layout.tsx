import type { ReactNode } from "react";
import { PageShell } from "@/components/PageShell";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <PageShell label="Docs">
      <article className="prose">{children}</article>
    </PageShell>
  );
}
