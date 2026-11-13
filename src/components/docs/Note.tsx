import type { ReactNode } from "react";
import s from "./prose.module.css";

// An aside in the docs: an open question, a caveat, a thing that differs on
// the live network. MDX pages use it as <Note title="...">.
export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className={s.note}>
      {title ? <p className={s.noteTitle}>{title}</p> : null}
      {children}
    </aside>
  );
}
