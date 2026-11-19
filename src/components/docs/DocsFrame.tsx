import type { ReactNode } from "react";
import { DocArticle } from "./DocArticle";
import { DocFoot } from "./DocFoot";
import { DocsNav } from "./DocsNav";
import s from "./docs.module.css";
import { OnThisPage } from "./OnThisPage";
import prose from "./prose.module.css";

// Every docs page and every lexicon page, laid on the grid: the contents down
// the left, the page in the middle, its sections down the right, with
// anything in `rail` under them. The docs' order, titles and numbers are in
// src/content/docs.ts. The article is what the search index reads
// (data-pagefind-body, in DocArticle.tsx), so only these pages are searched.
export function DocsFrame({ children, rail }: { children: ReactNode; rail?: ReactNode }) {
  return (
    <div className={s.docs}>
      <aside className={s.side}>
        <DocsNav />
      </aside>
      <div className={s.main}>
        <DocArticle className={`${prose.prose} ${s.article}`}>{children}</DocArticle>
        <DocFoot />
      </div>
      <aside className={s.right}>
        <OnThisPage />
        {rail}
      </aside>
    </div>
  );
}
