"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./docs.module.css";

// A side column of the docs frame that sticks under the head and scrolls on its own. The browser
// scrollbar is hidden and replaced by a thumb on the column's rule, edge fades and a scroll-down
// button, all pointer-only: keyboard focus scrolls each link into view.

// How long data-moving stays after the last scroll event.
const SETTLE_MS = 800;

interface Fit {
  size: number;
  top: number;
  room: number;
  max: number;
}

export function Pane({ className, children }: { className: string; children: ReactNode }) {
  const pane = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const fit = useRef<Fit>({ size: 0, top: 0, room: 0, max: 0 });
  const drag = useRef<{ y: number; from: number; rate: number } | null>(null);
  const [scrolls, setScrolls] = useState(false);
  const [above, setAbove] = useState(false);
  const [below, setBelow] = useState(false);

  // Re-measures on scroll and when the column, its content or the rule resize. The thumb's
  // offset is written straight to --thumb-top, not through a render, since it changes every
  // scroll frame. Its length comes from the stylesheet, not the visible fraction.
  useEffect(() => {
    const aside = pane.current;
    const el = scroller.current;
    const rule = track.current;
    const bar = thumb.current;
    if (!aside || !el || !rule || !bar) return;
    let settle: number | undefined;

    const measure = () => {
      const max = el.scrollHeight - el.clientHeight;
      setScrolls(max > 1);
      setAbove(el.scrollTop > 1);
      setBelow(el.scrollTop < max - 1);
      const room = rule.clientHeight;
      const size = Math.min(room, bar.offsetHeight);
      const top = max > 0 ? ((room - size) * el.scrollTop) / max : 0;
      fit.current = { size, top, room, max };
      aside.style.setProperty("--thumb-top", `${top}px`);
    };

    const onScroll = () => {
      measure();
      aside.dataset.moving = "";
      window.clearTimeout(settle);
      settle = window.setTimeout(() => delete aside.dataset.moving, SETTLE_MS);
    };

    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    // The rule only gets a height once the column overflows, and the thumb's room is read from it.
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    watch.observe(rule);
    if (body.current) watch.observe(body.current);
    return () => {
      el.removeEventListener("scroll", onScroll);
      watch.disconnect();
      window.clearTimeout(settle);
    };
  }, []);

  // Pressing the thumb drags it. Pressing elsewhere on the rule jumps the thumb to the pointer
  // first, like a jump-to-click scrollbar, then drags.
  const grab = (event: PointerEvent<HTMLDivElement>) => {
    const el = scroller.current;
    const rule = track.current;
    if (event.button !== 0 || !el || !rule) return;
    event.preventDefault();
    const { size, top, room, max } = fit.current;
    if (max <= 0 || room <= size) return;
    const rate = max / (room - size);
    const y = event.clientY - rule.getBoundingClientRect().top;
    if (y < top || y > top + size) {
      const to = Math.min(room - size, Math.max(0, y - size / 2));
      el.scrollTop = to * rate;
    }
    drag.current = { y: event.clientY, from: el.scrollTop, rate };
    rule.setPointerCapture(event.pointerId);
    pane.current?.setAttribute("data-dragging", "");
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !scroller.current) return;
    scroller.current.scrollTop = d.from + (event.clientY - d.y) * d.rate;
  };

  const drop = () => {
    drag.current = null;
    pane.current?.removeAttribute("data-dragging");
  };

  const more = () => {
    const el = scroller.current;
    if (!el) return;
    const still = prefersReducedMotion();
    el.scrollBy({ top: Math.round(el.clientHeight * 0.7), behavior: still ? "instant" : "smooth" });
  };

  return (
    <aside
      ref={pane}
      className={`${s.pane} ${className}`}
      data-scrolls={scrolls ? "" : undefined}
      data-above={above ? "" : undefined}
      data-below={below ? "" : undefined}
    >
      <div ref={scroller} className={s.scroll} data-scroll>
        <div ref={body}>{children}</div>
      </div>
      <div
        ref={track}
        className={s.track}
        onPointerDown={grab}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
        aria-hidden
      >
        <div ref={thumb} className={s.thumb} />
      </div>
      <button
        type="button"
        className={s.paneMore}
        onClick={more}
        tabIndex={-1}
        aria-hidden
        title="More below"
      >
        <Icon name="chevron" size={18} />
      </button>
    </aside>
  );
}
