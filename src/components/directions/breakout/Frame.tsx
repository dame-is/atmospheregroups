import Link from "next/link";
import type { ReactNode } from "react";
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

// The running head. `href` is the version's own address; anything passed in
// sits along its bottom edge.
export function Head({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <header className={s.head}>
      <Link href={href} className={s.brand}>
        <span className={s.mark} aria-hidden="true" />
        Open Social
      </Link>
      <span className={s.tag}>A proposed standard for groups on atproto</span>
      <nav className={s.nav} aria-label="Open Social">
        <Link href="/docs/">Docs</Link>
        <Link href="/reference/lexicons/">Lexicons</Link>
      </nav>
      {children}
    </header>
  );
}
