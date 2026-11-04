"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Audiences } from "./Audiences";
import s from "./breakout.module.css";
import { COLUMNS } from "./columns";
import { Ending } from "./Ending";
import { flex } from "./fonts";
import { Opening } from "./Opening";
import { Anywhere, Numbers, Once } from "./Statements";
import { useScene } from "./useScene";

// Breakout: a kinetic type poster. The page is a Swiss grid made visible,
// and every section is one big statement with its own type behavior, driven
// by scroll. All copy here is placeholder, a draft for Dame to rewrite.

export const SECTIONS = [
  "Indoors",
  "Make it once",
  "Take it anywhere",
  "Comes along",
  "Who it's for",
  "The standard",
] as const;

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

// A running head, like a printed manual: where you are and how far along.
function Head() {
  const [active, setActive] = useState(0);
  const readout = useRef<HTMLSpanElement>(null);
  const bar = useScene<HTMLElement>("page", (p, el) => {
    el.style.setProperty("--page", p.toFixed(4));
    if (readout.current) readout.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
  });

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-section]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number(e.target.getAttribute("data-section")));
        }
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <header className={s.head} ref={bar}>
      <Link href="/directions/breakout/" className={s.brand}>
        <span className={s.mark} aria-hidden="true" />
        Open Social
      </Link>
      <span className={s.tag}>A proposed standard for groups on atproto</span>
      <span className={s.where} aria-live="off">
        <b>§ {String(active + 1).padStart(2, "0")}</b>
        <span>{SECTIONS[active]}</span>
      </span>
      <nav className={s.nav} aria-label="Open Social">
        <Link href="/docs/">Docs</Link>
        <Link href="/reference/lexicons/">Lexicons</Link>
        <span className={s.meter} aria-hidden="true">
          <span ref={readout}>000</span>
        </span>
      </nav>
      <span className={s.progress} aria-hidden="true" />
    </header>
  );
}
