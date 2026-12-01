"use client";

import { usePathname } from "next/navigation";
import { type CSSProperties, createContext, type ReactNode, useEffect, useState } from "react";
import { findDoc } from "@/content/docs";

// The number the docs frame showed last (none for an unnumbered page). Module state, because the
// spec and lexicon pages mount their own frame on each page. Cleared on unmount, so arriving from
// elsewhere on the site plays no roll.
let shown: { number?: string } | undefined;

/** The page the docs' frame showed before this one, if it did. */
export function lastShown() {
  return shown;
}

/** This page's number, and the one its title rolls from. */
export const DocNumber = createContext<{ number?: string; from?: string }>({});

// A page's article, carrying its number from src/content/docs.ts for DocTitle and the section
// numbers in prose.module.css; pages outside the docs' list have none. data-moved marks arrival
// from another docs-frame page, so the rest eases in after the title; a fresh load doesn't.
// `numbered` sets data-sections to count the article's own sections from 1, as the spec's does.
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

  // What was showing when this page arrived, read during render, before the effect below
  // records this page.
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
