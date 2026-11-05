import type { ReactNode } from "react";
import { PageShell } from "@/components/PageShell";

export default function ReferenceLayout({ children }: { children: ReactNode }) {
  return (
    <PageShell label="Reference">
      <div className="prose">{children}</div>
    </PageShell>
  );
}
