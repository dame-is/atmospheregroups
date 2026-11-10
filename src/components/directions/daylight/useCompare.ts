"use client";

import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
} from "react";

// The line you drag between two pictures of the same thing. It writes its
// position to --x on the frame (a percentage from the left) and to the
// slider's aria values, without re-rendering what's inside the frame.
//
// `rest` is where the line sits until someone moves it: a number, or a
// function that measures it from the frame (it's asked again when the frame
// changes size, for as long as nobody has touched the line). The first time
// the frame comes into view the line leans over and back once, to show it
// moves. `grab` says what a mouse can drag: the whole frame, or only the
// line. A finger only ever drags the line, so the page still scrolls.

interface Options {
  rest: number | ((frame: HTMLElement) => number | null);
  grab?: "frame" | "handle";
  /** How far the line leans, in percent, when it first comes into view. */
  lean?: number;
  /** What a screen reader says for a position. */
  say: (x: number) => string;
}

export interface Compare {
  frame: React.RefObject<HTMLDivElement | null>;
  handle: React.RefObject<HTMLDivElement | null>;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
}

const clamp = (v: number) => Math.min(100, Math.max(0, v));

export function useCompare(options: Options): Compare {
  const frame = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const opts = useRef(options);
  opts.current = options;
  const x = useRef(50);
  const touched = useRef(false);

  const set = useRef((v: number) => {
    const c = clamp(v);
    x.current = c;
    frame.current?.style.setProperty("--x", `${c.toFixed(2)}%`);
    const h = handle.current;
    if (!h) return;
    h.setAttribute("aria-valuenow", String(Math.round(c)));
    h.setAttribute("aria-valuetext", opts.current.say(Math.round(c)));
  }).current;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let leaning = false;
    let leant = false;

    const rest = () => {
      const r = opts.current.rest;
      return typeof r === "function" ? r(el) : r;
    };
    const settle = () => {
      if (touched.current || leaning) return;
      const r = rest();
      if (r !== null) set(r);
    };
    settle();

    const ro = new ResizeObserver(settle);
    ro.observe(el);
    // Where the line rests can depend on the type, which may arrive late.
    document.fonts?.ready.then(settle);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || leant || touched.current) return;
        leant = true;
        io.disconnect();
        if (calm) return;
        const from = rest();
        if (from === null) return;
        const by = opts.current.lean ?? 8;
        leaning = true;
        const t0 = performance.now() + 500;
        const run = (t: number) => {
          if (touched.current) {
            leaning = false;
            return;
          }
          const p = Math.min(1, Math.max(0, (t - t0) / 1500));
          set(from + Math.sin(p * Math.PI) * by * (1 - p * 0.35));
          if (p < 1) raf = requestAnimationFrame(run);
          else {
            leaning = false;
            settle();
          }
        };
        raf = requestAnimationFrame(run);
      },
      { threshold: 0.5 },
    );
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [set]);

  const setFrom = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (r?.width) set(((clientX - r.left) / r.width) * 100);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const target = e.target as Element;
    const onHandle = Boolean(target.closest("[data-handle]"));
    if (!onHandle) {
      if ((opts.current.grab ?? "handle") === "handle" || e.pointerType === "touch") return;
      if (target.closest("a, button, input")) return;
    }
    touched.current = true;
    // Keeps the drag from selecting the words it passes over.
    e.preventDefault();
    handle.current?.focus({ preventScroll: true });
    setFrom(e.clientX);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId) setFrom(ev.clientX);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const step = e.shiftKey ? 20 : 5;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? x.current - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? x.current + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    touched.current = true;
    set(next);
  };

  return { frame, handle, onPointerDown, onKeyDown };
}
