"use client";

// The hillside behind a page: a 3D green hill under a blue sky (scene.ts),
// loaded on demand. Until it's up, or where WebGL isn't there, a flat picture
// of the same sky and field stands in for it.
//
// The page says where the hill's crest goes by setting --crest on this or an
// ancestor (a length from the top, so it can follow the page's own layout and
// breakpoints). `day` eases between dawn (0) and day (1). While `active` is
// false it keeps its last picture and stops drawing, for when the page has it
// covered. `intro` brings the view down from the sky onto the hill when it
// first appears. `depth` is how deep a blue the sky gets at the top: 1 is the
// full deep blue, less is paler, for a page with a lot of words on its sky.

import { useEffect, useRef, useState } from "react";
import h from "./hillside.module.css";
import type { HillsideScene } from "./scene";

export function Hillside({
  day = 1,
  active = true,
  intro = false,
  depth = 1,
  className,
}: {
  day?: number;
  active?: boolean;
  intro?: boolean;
  depth?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const crestRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HillsideScene | null>(null);
  const want = useRef({ day, active, intro, depth, inView: true });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const crest = crestRef.current;
    const canvas = canvasRef.current;
    if (!host || !crest || !canvas) return;
    let gone = false;
    let scene: HillsideScene | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let idle = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      const { createHillside } = await import("./scene");
      if (gone) return;
      scene = createHillside(canvas, {
        calm,
        day: want.current.day,
        depth: want.current.depth,
        onReady: () => setReady(true),
        onLost: () => setReady(false),
      });
      if (!scene) return;
      sceneRef.current = scene;
      const s = scene;
      const fit = () =>
        s.resize(
          host.clientWidth,
          host.clientHeight,
          crest.offsetHeight / (host.clientHeight || 1),
        );
      s.setActive(want.current.active && want.current.inView);
      if (want.current.intro) s.intro();
      fit();
      ro = new ResizeObserver(fit);
      ro.observe(host);
      ro.observe(crest);
      io = new IntersectionObserver(([e]) => {
        want.current.inView = e.isIntersecting;
        s.setActive(want.current.active && want.current.inView);
      });
      io.observe(host);
    };

    // Shown now: start now. Covered for the moment: start when the page is idle.
    if (want.current.active) start();
    else {
      const w = window as Window & {
        requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      };
      idle = w.requestIdleCallback
        ? w.requestIdleCallback(() => start(), { timeout: 2500 })
        : window.setTimeout(() => start(), 1200);
    }

    return () => {
      gone = true;
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idle) {
        if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
        window.clearTimeout(idle);
      }
      ro?.disconnect();
      io?.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    want.current.day = day;
    sceneRef.current?.setDay(day);
  }, [day]);

  useEffect(() => {
    want.current.active = active;
    sceneRef.current?.setActive(active && want.current.inView);
  }, [active]);

  return (
    <div
      ref={hostRef}
      className={`${h.hillside} ${className ?? ""}`}
      data-ready={ready || undefined}
      data-dawn={day < 0.5 || undefined}
      aria-hidden="true"
    >
      <div ref={crestRef} className={h.crest} />
      <canvas ref={canvasRef} className={h.canvas} />
    </div>
  );
}
