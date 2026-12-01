import type { ReactNode } from "react";
import s from "./prose.module.css";

// An aside in the docs, such as an open question or a caveat. MDX: <Note title="...">.
export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className={s.note}>
      {title ? <p className={s.noteTitle}>{title}</p> : null}
      {children}
    </aside>
  );
}
