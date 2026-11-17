"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { FIRST_PASS_LINKS as MAIN_LINKS } from "@/lib/nav";
import s from "./FirstPassHeader.module.css";
import { Logo } from "./Logo";

// A floating bar over the sky. Clear glass at the top of the page, frosted
// paper once the page has scrolled, so it reads over sky and over content.
export function FirstPassHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the phone menu after navigating.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  return (
    <header className={s.header} data-scrolled={scrolled || undefined}>
      <Link href="/" className={s.home} aria-label="Atmospheric Groups, home">
        <Logo />
      </Link>

      <nav className={s.nav} aria-label="Main">
        {MAIN_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={s.link}
            aria-current={pathname.startsWith(link.href) ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className={s.end}>
        <ThemeToggle />
        <details className={s.menu} ref={menu}>
          <summary aria-label="Menu">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </summary>
          <nav className={s.sheet} aria-label="Main">
            {MAIN_LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
