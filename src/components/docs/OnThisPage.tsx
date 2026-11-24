"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { findDoc } from "@/content/docs";
import s from "./docs.module.css";

interface Heading {
  id: string;
  text: string;
  number?: string;
}

// The page's sections, down the right on a wide screen, with the one you're
// reading marked. Read from the page once it's there, so MDX pages need
// nothing extra. On a page in the docs' list, each of the article's own
// sections carries its number, counted the way the prose styles count them
// (src/content/docs.ts). On a page whose article counts its sections from 1
// (data-sections, as the proposal's does), they carry those numbers.
//
// Read before the page is painted, so the last page's list is never seen
// beside this one, and each page's list fades in with the page
// (docs.module.css).
export function OnThisPage() {
  const pathname = usePathname();
  const [toc, setToc] = useState<{ path: string; headings: Heading[] }>({
    path: pathname,
    headings: [],
  });
  const [active, setActive] = useState<string | null>(null);

  useLayoutEffect(() => {
    const article = document.querySelector("[data-doc]");
    if (!article) return;
    const page = findDoc(pathname)?.page.number;
    const counted = article.hasAttribute("data-sections");
    const own = Array.from(article.children).filter((el) => el.tagName === "H2");
    const found = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2[id]"));
    setToc({
      path: pathname,
      headings: found.map((h) => {
        const i = own.indexOf(h);
        return {
          id: h.id,
          text: h.textContent ?? "",
          number: i < 0 ? undefined : page ? `${page}.${i + 1}` : counted ? `${i + 1}` : undefined,
        };
      }),
    });
    setActive(found[0]?.id ?? null);
    if (!found.length) return;

    // The section you're in is the last one whose heading has passed the top
    // third of the screen.
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = found[0].id;
      for (const h of found) if (h.getBoundingClientRect().top < line) current = h.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (toc.headings.length < 2) return null;

  return (
    <nav className={s.toc} aria-label="On this page">
      <h2>On this page</h2>
      <ul key={toc.path}>
        {toc.headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={h.id === active ? "location" : undefined}
              className={h.number ? s.numbered : undefined}
            >
              {h.number ? <span className={s.tocNo}>{h.number}</span> : null}
              <span>{h.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
