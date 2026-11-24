import type { ReactNode } from "react";
import { DocArticle } from "./DocArticle";
import { DocFoot } from "./DocFoot";
import { DocsNav } from "./DocsNav";
import s from "./docs.module.css";
import { OnThisPage } from "./OnThisPage";
import { Pane } from "./Pane";
import prose from "./prose.module.css";

// Every docs page and every lexicon page, laid on the grid: the contents down
// the left, the page in the middle, its sections down the right, with
// anything in `rail` under them. The two side columns scroll on their own
// (Pane.tsx). The docs' order, titles and numbers are in
// src/content/docs.ts. The article is what the search index reads
// (data-pagefind-body, in DocArticle.tsx), so only these pages are searched.
//
// The proposal's pages sit in the same frame with their own list down the
// left and their own foot (src/components/proposal/ProposalFrame.tsx).
// `numbered` numbers a page's own sections from 1 where it has no number of
// its own in the docs, as the proposal's text does.
export function DocsFrame({
  children,
  rail,
  nav = <DocsNav />,
  foot = <DocFoot />,
  numbered = false,
}: {
  children: ReactNode;
  rail?: ReactNode;
  nav?: ReactNode;
  foot?: ReactNode;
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
