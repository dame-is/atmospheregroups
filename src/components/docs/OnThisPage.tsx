"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import s from "./docs.module.css";

interface Heading {
  id: string;
  text: string;
}

// The page's sections, down the right on a wide screen, with the one you're
// reading marked. Read from the page once it's there, so MDX pages need
// nothing extra.
export function OnThisPage() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-read on route change
  useEffect(() => {
    const article = document.querySelector("[data-doc]");
    if (!article) return;
    const found = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2[id]"));
    setHeadings(found.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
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

  if (headings.length < 2) return null;

  return (
    <nav className={s.toc} aria-label="On this page">
      <h2>On this page</h2>
      <ul>
        {headings.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`} aria-current={h.id === active ? "location" : undefined}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
