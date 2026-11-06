"use client";

import Link from "next/link";
import { Audiences } from "./Audiences";
import s from "./breakout.module.css";
import { Ending } from "./Ending";
import { flex } from "./fonts";
import { Opening } from "./Opening";
import { Anywhere, Numbers, Once } from "./Statements";
import { useScene } from "./useScene";

// Breakout: a kinetic type poster. The page is a Swiss grid made visible,
// and every section is one big statement with its own type behavior, driven
// by scroll. All copy here is placeholder, a draft for Dame to rewrite.

// The twelve columns of the grid.
const COLUMNS = Array.from({ length: 12 }, (_, i) => i);

export function Breakout() {
  return (
    <main className={`${flex.variable} ${s.root}`}>
      <Grid />
      <Head />
      <Opening />
      <Once />
      <Anywhere />
      <Numbers />
      <Audiences />
      <Ending />
    </main>
  );
}

// The columns, drawn as thin rules over the whole page.
function Grid() {
  return (
    <div className={s.grid} aria-hidden="true">
      {COLUMNS.map((c) => (
        <span key={c} />
      ))}
    </div>
  );
}

// A running head, like a printed manual, with a thin bar for how far along.
function Head() {
  const bar = useScene<HTMLElement>("page", (p, el) => {
    el.style.setProperty("--page", p.toFixed(4));
  });

  return (
    <header className={s.head} ref={bar}>
      <Link href="/directions/breakout/" className={s.brand}>
        <span className={s.mark} aria-hidden="true" />
        Open Social
      </Link>
      <span className={s.tag}>A proposed standard for groups on atproto</span>
      <nav className={s.nav} aria-label="Open Social">
        <Link href="/docs/">Docs</Link>
        <Link href="/reference/lexicons/">Lexicons</Link>
      </nav>
      <span className={s.progress} aria-hidden="true" />
    </header>
  );
}
