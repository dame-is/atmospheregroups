"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { MAIN_LINKS } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./head.module.css";
import { Mark } from "./Mark";
import { ThemeSwitch, ThemeToggle } from "./ThemeToggle";

// The running head, as on the landing page: a strip of paper over the top of
// every page, ruled off underneath like a printed manual's. The section
// you're in is marked by a piece of the rule in signal orange, the way
// Liftoff's bar fills. On a phone the links fold into a menu, and the day and
// night switch goes in with them.
export function Head() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);

  // Close the phone menu after navigating.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  const current = (href: string) =>
    pathname === href || pathname.startsWith(href) ? ("page" as const) : undefined;

  // On the docs and the lexicon reference, the rule under the head fills as
  // the page is read, the way Liftoff's bar fills as its story plays.
  const reading = pathname.startsWith("/docs/") || pathname.startsWith("/reference/");

  return (
    <header className={s.head}>
      <Link href="/" className={s.brand}>
        <Mark />
        {site.name}
      </Link>

      <nav className={s.nav} aria-label="Main">
        {MAIN_LINKS.map((link) => (
          <Link key={link.href} href={link.href} aria-current={current(link.href)}>
            {link.label}
          </Link>
        ))}
      </nav>

      <div className={s.end}>
        <ThemeToggle />
        <details className={s.menu} ref={menu}>
          <summary>
            <span className={s.open}>Menu</span>
            <span className={s.shut}>Close</span>
          </summary>
          <div className={s.sheet}>
            <nav aria-label="Main">
              <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
                Home
              </Link>
              {MAIN_LINKS.map((link) => (
                <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <ThemeSwitch className={s.switch} />
          </div>
        </details>
      </div>
      {reading ? <span className={s.read} aria-hidden="true" /> : null}
    </header>
  );
}
