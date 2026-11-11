"use client";

import { type RefObject, useEffect, useRef } from "react";

// Two ways to move a scene from 0 to 1. Breakout's first version ties it to the
// scroll position; the version that plays on its own runs it on a clock, once,
// when the scene comes into view. Either way a scene only writes CSS custom
// properties, so the same scene works under both.
//
// The scrolled scenes share one requestAnimationFrame loop. Section geometry
// is measured on resize only, so each frame reads window.scrollY and writes
// CSS custom properties, never the other way round.

export type SceneMode =
  // A tall section with a sticky stage: 0 when it reaches the top, 1 when it lets go.
  | "sticky"
  // 0 when the section's top enters the viewport, 1 when its bottom leaves.
  | "through"
  // 0 when the section's top enters the viewport, 1 at the bottom of the page.
  | "end"
  // The whole page.
  | "page"
  // Not tied to scrolling: 0 to 1 on a clock, once, when it comes into view.
  | "plays";

interface Scene {
  el: HTMLElement;
  mode: Exclude<SceneMode, "plays">;
  update: (p: number) => void;
  top: number;
  height: number;
  last: number;
}

const scenes = new Set<Scene>();
let frame = 0;
let viewport = 1;
let maxScroll = 1;
let observer: ResizeObserver | null = null;

function measure() {
  viewport = window.innerHeight;
  maxScroll = Math.max(1, document.documentElement.scrollHeight - viewport);
  const y = window.scrollY;
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    s.top = r.top + y;
    s.height = r.height;
    s.last = -1;
  }
}

function progressOf(s: Scene, y: number): number {
  let p = 0;
  if (s.mode === "sticky") p = (y - s.top) / Math.max(1, s.height - viewport);
  else if (s.mode === "through") p = (y + viewport - s.top) / Math.max(1, s.height + viewport);
  else if (s.mode === "end") {
    const start = s.top - viewport;
    p = (y - start) / Math.max(1, maxScroll - start);
  } else p = y / maxScroll;
  return Math.min(1, Math.max(0, p));
}

function tick() {
  frame = 0;
  const y = window.scrollY;
  for (const s of scenes) {
    const p = progressOf(s, y);
    if (p !== s.last) {
      s.last = p;
      s.update(p);
    }
  }
}

function request() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function remeasure() {
  measure();
  request();
}

function start() {
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", remeasure);
  observer = new ResizeObserver(remeasure);
  observer.observe(document.body);
  document.fonts?.ready.then(remeasure);
}

function stop() {
  window.removeEventListener("scroll", request);
  window.removeEventListener("resize", remeasure);
  observer?.disconnect();
  observer = null;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Plays a scene through once, over `ms`, when most of its type is on screen.
// The type is whatever the scene marks `data-cue`, or the whole scene. Waiting
// for the type, not for the section's top edge, matters on a phone: a short
// swipe brings a statement in a piece at a time, and it shouldn't have
// finished playing before it has arrived.
//
// Until the script gets here the CSS shows the scene finished, so a scene
// that is already on screen or above it when the page loads (a reload half
// way down) is left that way instead of being wound back in view.
function playOnce(el: HTMLElement, ms: number, update: (p: number) => void): () => void {
  const cue = el.querySelector<HTMLElement>("[data-cue]") ?? el;
  if (cue.getBoundingClientRect().top < window.innerHeight * 0.75) return () => {};
  update(0);
  let raf = 0;
  let began = 0;
  const step = (now: number) => {
    if (!began) began = now;
    const p = Math.min(1, (now - began) / ms);
    update(p);
    if (p < 1) raf = requestAnimationFrame(step);
  };
  // Four fifths of it showing, or four fifths of the screen if it's taller than that.
  const share = Math.min(0.8, (0.8 * window.innerHeight) / Math.max(1, cue.offsetHeight));
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < share - 0.01) return;
      io.disconnect();
      raf = requestAnimationFrame(step);
    },
    { threshold: share },
  );
  io.observe(cue);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
  };
}

// Calls `update` with the scene's progress (0 to 1) whenever it changes. With
// reduced motion it never runs, and the CSS shows each scene's final state.
// `ms` is how long a scene takes when it plays on its own.
export function useScene<T extends HTMLElement>(
  mode: SceneMode,
  update: (p: number, el: T) => void,
  ms = 2400,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(update);
  useEffect(() => {
    latest.current = update;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (mode === "plays") return playOnce(el, ms, (p) => latest.current(p, el));
    const scene: Scene = {
      el,
      mode,
      update: (p) => latest.current(p, el),
      top: 0,
      height: 0,
      last: -1,
    };
    if (scenes.size === 0) start();
    scenes.add(scene);
    measure();
    request();
    return () => {
      scenes.delete(scene);
      if (scenes.size === 0) stop();
    };
  }, [mode, ms]);
  return ref;
}

// Small helpers for timelines.
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeIn = (t: number) => t ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function setVars(el: HTMLElement, vars: Record<string, number>) {
  for (const k in vars) el.style.setProperty(k, vars[k].toFixed(4));
}
