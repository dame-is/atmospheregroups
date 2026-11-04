import type { ReactNode } from "react";
import { Sky } from "@/components/sky/Sky";
import s from "./PageShell.module.css";

// Long-form pages: a strip of sky with the section's name, then the page.
export function PageShell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <Sky size="compact">
        <p className={s.label}>{label}</p>
      </Sky>
      <div className={`wrap ${s.body}`}>{children}</div>
    </>
  );
}
