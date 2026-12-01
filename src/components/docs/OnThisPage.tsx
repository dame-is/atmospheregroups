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

// The article's h2s down the right, with the current one marked, numbered as prose.module.css
// numbers them. Read in a layout effect so the last page's list never paints beside this one;
// the list is keyed by path so its fade-in in docs.module.css replays.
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

    // The current section is the last whose heading is above 30% of the viewport height.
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
