"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import s from "./docs.module.css";

// Search over the docs and the lexicon reference. The index is built from the
// finished pages by Pagefind after `next build` (scripts/postbuild.mjs) and
// read in the browser, so there's no server behind it. It's fetched the first
// time the box is used. Under `next dev` there's no index, and the box says so.

interface Hit {
  url: string;
  title: string;
  excerpt: string;
}

interface PagefindResult {
  url: string;
  excerpt: string;
  meta: { title?: string };
}

interface Pagefind {
  debouncedSearch: (
    query: string,
    options?: object,
    wait?: number,
  ) => Promise<{ results: { data: () => Promise<PagefindResult> }[] } | null>;
}

const INDEX = "/pagefind/pagefind.js";
const MOST = 6;

let loading: Promise<Pagefind> | undefined;
function load() {
  loading ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ INDEX);
  return loading;
}

export function DocsSearch() {
  const id = useId();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [missing, setMissing] = useState(false);
  const latest = useRef("");

  // A new page starts with an empty box.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change
  useEffect(() => {
    setQuery("");
    setHits(null);
  }, [pathname]);

  const search = async (value: string) => {
    setQuery(value);
    latest.current = value;
    const q = value.trim();
    if (!q) {
      setHits(null);
      return;
    }
    try {
      const pagefind = await load();
      const found = await pagefind.debouncedSearch(q, {}, 160);
      // Null means a newer search took this one's place.
      if (!found || latest.current !== value) return;
      const data = await Promise.all(found.results.slice(0, MOST).map((r) => r.data()));
      if (latest.current !== value) return;
      setHits(data.map((d) => ({ url: d.url, title: d.meta.title ?? d.url, excerpt: d.excerpt })));
    } catch {
      loading = undefined;
      setMissing(true);
    }
  };

  return (
    <search className={s.search}>
      <label htmlFor={id} className="visually-hidden">
        Search the docs
      </label>
      <input
        id={id}
        type="search"
        value={query}
        placeholder="Search the docs"
        autoComplete="off"
        spellCheck={false}
        onFocus={() => {
          load().catch(() => {
            loading = undefined;
          });
        }}
        onChange={(e) => search(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") search("");
        }}
      />
      <div aria-live="polite">
        {missing ? (
          <p className={s.searchNote}>Search runs on the built site, not in development.</p>
        ) : hits && hits.length === 0 ? (
          <p className={s.searchNote}>Nothing found for "{query.trim()}".</p>
        ) : hits ? (
          <ol className={s.hits}>
            {hits.map((hit) => (
              <li key={hit.url}>
                <Link href={hit.url}>
                  <span className={s.hitTitle}>{hit.title}</span>
                  <span
                    className={s.hitExcerpt}
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: Pagefind's excerpt of this site's own pages, escaped by it, with <mark> around the match
                    dangerouslySetInnerHTML={{ __html: hit.excerpt }}
                  />
                </Link>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </search>
  );
}
