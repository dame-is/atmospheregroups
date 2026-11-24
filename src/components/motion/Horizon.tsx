"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./horizon.module.css";

// Going from one part of the site to another, the page changes through the
// horizon: the sky opens up and the field opens down from a line across the
// middle, the new page arrives behind them, and they close again. It's the
// burst on the landing page, played as two even motions, one on each page.
//
// The new page starts loading as the cover shuts, so there's little to wait
// for once it's shut, and the cover only opens once the new page has painted
// under it. A click partway through, or the back button, turns the bands
// around from wherever they are.
//
// Only between parts: within the docs, or along one page, a link is a plain
// link. Nor with reduced motion, a modified click, a new tab or the browser's
// own back and forward.

const SHUT_MS = 400;
const OPEN_MS = 500;
// Even on both ends, so neither the shutting nor the opening jumps.
const EASE = "cubic-bezier(0.45, 0, 0.55, 1)";
// If the new page never comes, the cover doesn't stay shut.
const GIVE_UP_MS = 4000;

// The docs and the lexicon reference are one part: they share a frame.
function part(pathname: string) {
  const first = pathname.split("/")[1] ?? "";
  return first === "reference" ? "docs" : first;
}

// Moves both bands from wherever they are to `to` (0 is the line, 1 is the
// whole screen), taking the share of `ms` that the distance needs. Resolves
// true when they get there, false if another move took over first.
function move(cover: HTMLElement, to: number, ms: number) {
  const bands = Array.from(cover.children) as HTMLElement[];
  const from = new DOMMatrixReadOnly(getComputedStyle(bands[0]).transform).d;
  const runs = bands.map((band) => {
    for (const run of band.getAnimations()) run.cancel();
    return band.animate([{ transform: `scaleY(${from})` }, { transform: `scaleY(${to})` }], {
      duration: ms * Math.abs(to - from),
      easing: EASE,
      fill: "forwards",
    });
  });
  return Promise.all(runs.map((run) => run.finished)).then(
    () => true,
    () => false,
  );
}

export function Horizon() {
  const pathname = usePathname();
  const router = useRouter();
  const cover = useRef<HTMLDivElement>(null);
  // Each shutting gets a number. One that a later click or the back button
  // has overtaken doesn't go anywhere when it's done.
  const turn = useRef(0);
  const giveUp = useRef(0);

  const open = useCallback(() => {
    const el = cover.current;
    if (!el?.hasAttribute("data-shut")) return;
    turn.current++;
    window.clearTimeout(giveUp.current);
    el.removeAttribute("data-shut");
    // Flat again, the cover goes out of sight (horizon.module.css says why).
    // A click that turns it around partway leaves it showing.
    move(el, 0, OPEN_MS).then((opened) => {
      if (opened) el.removeAttribute("data-moving");
    });
  }, []);

  // The new page is in. Wait for a frame of it to paint, then open.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the page changes
  useEffect(() => {
    if (!cover.current?.hasAttribute("data-shut")) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(open);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, open]);

  useEffect(() => {
    const el = cover.current;
    if (!el || typeof el.animate !== "function") return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (prefersReducedMotion()) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
      // A file, like llms.txt, isn't a page.
      if (/\.[a-z0-9]+$/i.test(a.pathname)) return;
      if (part(a.pathname) === part(location.pathname)) return;

      e.preventDefault();
      const href = a.pathname + a.search + a.hash;
      const mine = ++turn.current;
      window.clearTimeout(giveUp.current);
      router.prefetch(href);
      el.setAttribute("data-moving", "");
      el.setAttribute("data-shut", "");
      move(el, 1, SHUT_MS).then((shut) => {
        if (!shut || turn.current !== mine) return;
        router.push(href);
        giveUp.current = window.setTimeout(open, GIVE_UP_MS);
      });
    };
    // A page the browser kept and brought back with the cover shut opens again.
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) open();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onShow);
      window.clearTimeout(giveUp.current);
    };
  }, [router, open]);

  return (
    <div ref={cover} className={s.horizon} aria-hidden="true">
      <span className={s.sky} />
      <span className={s.field} />
    </div>
  );
}
