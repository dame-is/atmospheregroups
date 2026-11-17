"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import s from "./horizon.module.css";

// Going from one part of the site to another, the page changes through the
// horizon: the sky opens up and the field opens down from a line across the
// middle, the new page arrives behind them, and they close again. It's the
// burst on the landing page, in a third of a second.
//
// Only between parts: within the docs, or along one page, a link is a plain
// link. Nor with reduced motion, a modified click, a new tab or the browser's
// own back and forward.

const COVER_MS = 300;

// The docs and the lexicon reference are one part: they share a frame.
function part(pathname: string) {
  const first = pathname.split("/")[1] ?? "";
  return first === "reference" ? "docs" : first;
}

export function Horizon() {
  const pathname = usePathname();
  const router = useRouter();
  const cover = useRef<HTMLDivElement>(null);
  const waiting = useRef(false);

  // The new page is in: let it paint, then open.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the page changes
  useEffect(() => {
    if (!waiting.current) return;
    waiting.current = false;
    const t = window.setTimeout(() => cover.current?.removeAttribute("data-shut"), 60);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    let go = 0;
    let giveUp = 0;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
      // A file, like llms.txt, isn't a page.
      if (/\.[a-z0-9]+$/i.test(a.pathname)) return;
      if (part(a.pathname) === part(location.pathname)) return;
      const el = cover.current;
      if (!el) return;

      e.preventDefault();
      waiting.current = true;
      el.setAttribute("data-shut", "");
      window.clearTimeout(go);
      window.clearTimeout(giveUp);
      go = window.setTimeout(() => router.push(a.pathname + a.search + a.hash), COVER_MS);
      // Whatever happens to the page, the cover never stays shut.
      giveUp = window.setTimeout(() => {
        waiting.current = false;
        el.removeAttribute("data-shut");
      }, 2500);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(go);
      window.clearTimeout(giveUp);
    };
  }, [router]);

  return (
    <div ref={cover} className={s.horizon} aria-hidden="true">
      <span className={s.sky} />
      <span className={s.field} />
    </div>
  );
}
