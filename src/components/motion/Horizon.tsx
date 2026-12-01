"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./horizon.module.css";

// The transition between parts of the site: sky and field bands spread from a line across the
// middle to cover the screen, the next page loads under them, and they fold back to the line.
//
// Loading starts as the cover shuts, and it opens only once the new page has painted. A click or
// Back mid-transition reverses the bands from where they are. No transition within one part, with
// reduced motion, for modified clicks or new tabs, or on the browser's own back and forward.

const SHUT_MS = 400;
const OPEN_MS = 500;
// Eased evenly at both ends, so neither shutting nor opening jumps.
const EASE = "cubic-bezier(0.45, 0, 0.55, 1)";
// Opens the cover anyway if the new page never arrives.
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
  // Numbers each shut, so one overtaken by a later click or Back doesn't navigate when it ends.
  const turn = useRef(0);
  const giveUp = useRef(0);

  const open = useCallback(() => {
    const el = cover.current;
    if (!el?.hasAttribute("data-shut")) return;
    turn.current++;
    window.clearTimeout(giveUp.current);
    el.removeAttribute("data-shut");
    // Hidden once flat (horizon.module.css says why); a click that reverses it partway keeps it
    // visible.
    move(el, 0, OPEN_MS).then((opened) => {
      if (opened) el.removeAttribute("data-moving");
    });
  }, []);

  // After a route change, wait two frames so the new page has painted, then open.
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
    // Restored from the back/forward cache with the cover shut: open it.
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
