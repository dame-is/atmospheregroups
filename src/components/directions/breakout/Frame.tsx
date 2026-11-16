import Link from "next/link";
import type { ReactNode } from "react";
import { MAIN_LINKS } from "@/lib/nav";
import s from "./breakout.module.css";

// The frame both versions of Breakout share: the Swiss grid made visible, and
// a running head like a printed manual's.

// The twelve columns of the grid.
const COLUMNS = Array.from({ length: 12 }, (_, i) => i);

// The columns, drawn as thin rules over the whole page.
export function Grid() {
  return (
    <div className={s.grid} aria-hidden="true">
      {COLUMNS.map((c) => (
        <span key={c} />
      ))}
    </div>
  );
}

// The running head, with the same ways on as every other page's
// (src/components/site/Head.tsx). `href` is the version's own address;
// anything passed in sits along its bottom edge. On a narrow screen the links
// fold into a menu.
export function Head({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <header className={s.head}>
      <a className={s.skip} href="#bo-top">
        Skip to content
      </a>
      <Link href={href} className={s.brand}>
        <span className={s.mark} aria-hidden="true" />
        Open Social
      </Link>
      <Link href="/docs/status/" className={s.tag}>
        A proposed standard for groups on atproto
      </Link>
      <nav className={s.nav} aria-label="Main">
        {MAIN_LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      <details className={s.menu}>
        <summary>
          <span className={s.open}>Menu</span>
          <span className={s.shut}>Close</span>
        </summary>
        <nav className={s.sheet} aria-label="Main">
          {MAIN_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </details>
      {children}
    </header>
  );
}
