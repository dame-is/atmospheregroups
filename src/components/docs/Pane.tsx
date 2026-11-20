"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import s from "./docs.module.css";

// One of the docs' side columns on a wide screen: the contents down the left,
// a page's sections down the right. Each stays put under the head while the
// page scrolls past, and scrolls on its own when it's taller than the window.
// The browser's scrollbar is hidden (docs.module.css), so these say so
// instead: where there is more of it out of sight it fades out at that edge,
// and while there's more below, a button at its foot scrolls it down.
//
// The button is for a pointer only: from the keyboard, each link scrolls into
// view as it takes the focus, and a screen reader reads the whole list.
export function Pane({ className, children }: { className: string; children: ReactNode }) {
  const pane = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [above, setAbove] = useState(false);
  const [below, setBelow] = useState(false);

  // Measured as it scrolls, and again when it or what's in it changes size:
  // the window, the search's results, a section list that's grown.
  useEffect(() => {
    const el = pane.current;
    if (!el) return;
    const measure = () => {
      setAbove(el.scrollTop > 1);
      setBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    if (body.current) watch.observe(body.current);
    return () => {
      el.removeEventListener("scroll", measure);
      watch.disconnect();
    };
  }, []);

  const more = () => {
    const el = pane.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ top: Math.round(el.clientHeight * 0.7), behavior: still ? "instant" : "smooth" });
  };

  return (
    <aside
      ref={pane}
      className={`${s.pane} ${className}`}
      data-above={above ? "" : undefined}
      data-below={below ? "" : undefined}
    >
      <div ref={body}>{children}</div>
      <div className={s.paneEnd}>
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
      </div>
    </aside>
  );
}
