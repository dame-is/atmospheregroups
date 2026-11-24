"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

// The grid: the twelve columns, drawn as thin rules behind everything. Where
// there's a mouse, the rules nearest it darken a little and fade back, as if
// the layout sheet were lit from where you are (.site-grid in site.css reads
// --gx, the pointer's place counted in columns). Not on touch screens, and
// not with reduced motion (src/lib/motion.ts), which puts the light out if
// it's asked for while the page is open.
export function GridLight() {
  const grid = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const el = grid.current;
    if (!el || still !== false) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let raf = 0;
    let x = 0;
    const place = () => {
      raf = 0;
      const [first, second] = el.children as unknown as HTMLElement[];
      if (!first || !second) return;
      const column = second.offsetLeft - first.offsetLeft;
      if (column <= 0) return;
      const at = (x - el.getBoundingClientRect().left - first.offsetLeft) / column;
      el.style.setProperty("--gx", at.toFixed(2));
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      if (!raf) raf = requestAnimationFrame(place);
    };
    const onLeave = () => el.style.removeProperty("--gx");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, [still]);

  return (
    <div ref={grid} className="site-grid" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: twelve fixed columns
        <span key={i} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </div>
  );
}
