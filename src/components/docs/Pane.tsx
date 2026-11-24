"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./docs.module.css";

// One of the docs' side columns on a wide screen: the contents down the left,
// a page's sections down the right. Each stays put under the head while the
// page scrolls past, and scrolls on its own when it's taller than the window.
// The browser's scrollbar is hidden, and the column draws its own in the
// site's terms (docs.module.css, under "the side columns' own scroll"):
//
// - a short thumb on the grid's rule down the column's edge, as far down the
//   rule as the column is scrolled. Its length is set in the stylesheet, not
//   from how much of the column is in sight, so it stays a mark of where you
//   are rather than a long bar. It's quiet ink at rest and turns signal while
//   the pointer is over the column or it scrolls. Drag it, or press anywhere
//   on the rule to bring the thumb there and drag on from it;
// - a fade at an edge where there's more out of sight;
// - while there's more below, a button at the foot that scrolls it down.
//
// All three are for a pointer. From the keyboard each link scrolls into view
// as it takes the focus, and a screen reader reads the whole list.

// How long after the column stops scrolling its thumb goes quiet again.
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

  // Measured as it scrolls, and again when it or what's in it changes size:
  // the window, the search's results, a section list that's grown. The thumb
  // is set straight on the element, not through a render, since it moves
  // with every frame of a scroll.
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
    // The rule too, which only takes a size once the column turns out to
    // have more than fits, and the thumb's length is read from it.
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

  // Pressed on the thumb, it drags from where it is. Pressed elsewhere on the
  // rule, the thumb comes to the pointer first, as a scrollbar's does when
  // it's set to jump to the spot that's clicked, and drags on from there.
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
