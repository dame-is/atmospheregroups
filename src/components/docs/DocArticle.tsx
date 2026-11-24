"use client";

import { usePathname } from "next/navigation";
import { type CSSProperties, createContext, type ReactNode, useEffect, useState } from "react";
import { findDoc } from "@/content/docs";

// What the docs' frame showed last: a page's number, or none for a page that
// hasn't one, like a lexicon's own page. Kept outside React because the
// lexicon pages bring their own frame, so moving between them and the docs
// starts a new one. Forgotten once the frame is gone, so coming back to the
// docs from another part of the site starts still.
let shown: { number?: string } | undefined;

/** The page the docs' frame showed before this one, if it did. */
export function lastShown() {
  return shown;
}

/** This page's number, and the one its title rolls from. */
export const DocNumber = createContext<{ number?: string; from?: string }>({});

// The article of a docs page, carrying the page's number (src/content/docs.ts).
// Its title shows the number (DocTitle.tsx) and the prose styles set it before
// its sections' headings. A page that isn't in the docs' list, like a
// lexicon's own page, has none.
//
// Moving from one page to another in the docs, the title's number rolls from
// the last page's, and the rest of the page eases in after the title
// (data-moved, prose.module.css). Arriving from anywhere else, or loading the
// page fresh, it's all just there.
//
// `numbered` counts the article's own sections from 1 when the page has no
// number of its own (data-sections, prose.module.css), as the proposal's
// text does.
export function DocArticle({
  className,
  children,
  numbered = false,
}: {
  className: string;
  children: ReactNode;
  numbered?: boolean;
}) {
  const pathname = usePathname();
  const number = findDoc(pathname)?.page.number;

  // What was showing when this page came in. Read as the page changes, before
  // the effect below sets this page down as the one showing.
  const [arrival, setArrival] = useState(() => ({ path: pathname, before: lastShown() }));
  if (arrival.path !== pathname) setArrival({ path: pathname, before: lastShown() });

  useEffect(() => {
    shown = { number };
  }, [number]);
  useEffect(
    () => () => {
      shown = undefined;
    },
    [],
  );

  return (
    <DocNumber value={{ number, from: arrival.before?.number }}>
      <article
        className={className}
        data-doc
        data-pagefind-body
        data-number={number}
        data-sections={!number && numbered ? "" : undefined}
        data-moved={arrival.before ? "" : undefined}
        style={number ? ({ "--doc-number": `"${number}"` } as CSSProperties) : undefined}
      >
        {children}
      </article>
    </DocNumber>
  );
}
