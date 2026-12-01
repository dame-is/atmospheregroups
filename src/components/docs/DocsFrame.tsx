import type { ReactNode } from "react";
import { DocArticle } from "./DocArticle";
import s from "./docs.module.css";
import { OnThisPage } from "./OnThisPage";
import { Pane } from "./Pane";
import prose from "./prose.module.css";

// The frame for the docs and, through ProposalFrame, the spec and lexicon pages: `nav` down the
// left, the article and `foot` in the middle, its sections and `rail` down the right. Only the
// article is indexed for search (data-pagefind-body in DocArticle.tsx). `numbered` counts an
// unnumbered page's own sections from 1, as the spec's text does.
export function DocsFrame({
  children,
  rail,
  nav,
  foot,
  numbered = false,
}: {
  children: ReactNode;
  rail?: ReactNode;
  nav: ReactNode;
  foot: ReactNode;
  numbered?: boolean;
}) {
  return (
    <div className={s.docs}>
      <Pane className={s.side}>{nav}</Pane>
      <div className={s.main}>
        <DocArticle className={`${prose.prose} ${s.article}`} numbered={numbered}>
          {children}
        </DocArticle>
        {foot}
      </div>
      <Pane className={s.right}>
        <OnThisPage />
        {rail}
      </Pane>
    </div>
  );
}
