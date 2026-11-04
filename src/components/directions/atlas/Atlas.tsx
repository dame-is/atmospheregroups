"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./atlas.module.css";
import { type Cam, camFromMatrix, ease, MOBILE, targetFor, transformOf, zoomPath } from "./camera";
import { CELL, COLS, H, type Stop, W } from "./geo";
import { Compass, LegendSymbol } from "./Symbols";

export interface StopView extends Stop {
  grid: string;
  elev: number;
}

const STEP = 0.78; // scroll distance per stop, as a share of the screen height
const MINI_W = 176;
const MINI = MINI_W / W;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The page: a map held still in a sticky stage while the page scrolls past
// it. Scroll position picks the stop; the camera flies there. The legend,
// arrow keys and the index at the end jump straight to a stop.
export function Atlas({
  map,
  mini,
  stops,
  children,
}: {
  map: ReactNode;
  mini: string;
  stops: StopView[];
  children?: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  const camRef = useRef<Cam>({ x: W / 2, y: H / 2, z: 0.6 });
  const animRef = useRef<Animation | null>(null);
  const rafRef = useRef(0);
  const sizeRef = useRef({ w: 1440, h: 900 });
  const activeRef = useRef(0);

  const [active, setActive] = useState(0);
  const [landed, setLanded] = useState(-1);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [cardH, setCardH] = useState(260);
  const [legendOpen, setLegendOpen] = useState(false);

  const last = stops.length - 1;

  // The card is laid out (hidden) with the next stop's note before the
  // camera moves, so the camera can leave room for it.
  const cardHeight = useCallback(() => cardRef.current?.offsetHeight ?? 300, []);

  // Moves the frame, the grid letters, the minimap box and the scale bar to
  // match a camera. Called every frame during a flight.
  const paintHud = useCallback((c: Cam) => {
    const hud = hudRef.current;
    if (!hud) return;
    const { w, h } = sizeRef.current;
    const ox = w / 2 - c.x * c.z;
    const oy = h / 2 - c.y * c.z;
    hud.style.setProperty("--ox", `${ox.toFixed(1)}px`);
    hud.style.setProperty("--oy", `${oy.toFixed(1)}px`);
    hud.style.setProperty("--z", c.z.toFixed(4));
    hud.style.setProperty("--vw", `${w}px`);
    hud.style.setProperty("--vh", `${h}px`);
    // One map unit is 5 m. Pick a round length that draws 64 to 140 px long.
    const nice = [100, 200, 250, 500, 1000, 2000, 2500, 5000];
    const meters = nice.find((m) => (m / 5) * c.z >= 64) ?? 5000;
    if (scaleRef.current) {
      scaleRef.current.style.width = `${((meters / 5) * c.z).toFixed(1)}px`;
      scaleRef.current.dataset.label = meters >= 1000 ? `${meters / 1000} km` : `${meters} m`;
      scaleRef.current.dataset.half = meters >= 1000 ? `${meters / 2000}` : `${meters / 2}`;
    }
    if (readoutRef.current) {
      const col = COLS[Math.max(0, Math.min(7, Math.floor(c.x / CELL)))];
      const row = Math.max(1, Math.min(5, Math.floor(c.y / CELL) + 1));
      const ratio = Math.round(18900 / c.z / 100) * 100;
      readoutRef.current.textContent = `${col}${row}  ·  ${String(Math.round(c.x * 5)).padStart(5, "0")} E  ${String(Math.round(c.y * 5)).padStart(5, "0")} N  ·  1:${ratio.toLocaleString("en-US").replace(/,/g, " ")}`;
    }
  }, []);

  const place = useCallback(
    (c: Cam) => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const { w, h } = sizeRef.current;
      sheet.style.transform = transformOf(c, w, h);
      camRef.current = c;
      paintHud(c);
    },
    [paintHud],
  );

  const stopFlight = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    const anim = animRef.current;
    if (anim) {
      anim.onfinish = null;
      anim.cancel();
      animRef.current = null;
    }
  }, []);

  const fly = useCallback(
    (index: number) => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const { w, h } = sizeRef.current;
      const to = targetFor(stops[index], w, h, cardHeight()).cam;

      // Where the camera is right now, even mid-flight.
      let from = camRef.current;
      if (animRef.current) {
        from = camFromMatrix(getComputedStyle(sheet).transform, w, h) ?? from;
      }
      stopFlight();
      place(from);

      if (reducedMotion() || typeof sheet.animate !== "function") {
        place(to);
        setLanded(index);
        return;
      }

      const path = zoomPath(from, to, w);
      const frames: Keyframe[] = [];
      const N = 48;
      for (let i = 0; i <= N; i++)
        frames.push({ transform: transformOf(path.at(ease(i / N)), w, h) });
      const anim = sheet.animate(frames, {
        duration: path.duration,
        easing: "linear",
        fill: "forwards",
      });
      animRef.current = anim;

      const tick = () => {
        const t = Math.min(1, Number(anim.currentTime ?? 0) / path.duration);
        const c = path.at(ease(t));
        camRef.current = c;
        paintHud(c);
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      anim.onfinish = () => {
        cancelAnimationFrame(rafRef.current);
        place(to);
        anim.cancel();
        animRef.current = null;
        if (activeRef.current === index) setLanded(index);
      };
    },
    [stops, place, paintHud, stopFlight, cardHeight],
  );

  // Which stop the scroll position is on.
  const indexFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const rel = -track.getBoundingClientRect().top;
    return Math.max(0, Math.min(last, Math.round(rel / (sizeRef.current.h * STEP))));
  }, [last]);

  const go = useCallback(
    (index: number) => {
      const i = Math.max(0, Math.min(last, index));
      const track = trackRef.current;
      if (!track) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + i * sizeRef.current.h * STEP, behavior: "instant" });
      setActive(i);
      setLegendOpen(false);
    },
    [last],
  );

  // Measure, frame the right stop without a flight, and listen.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      sizeRef.current = { w: stage.clientWidth, h: stage.clientHeight };
      setSize(sizeRef.current);
    };
    measure();
    const i = indexFromScroll();
    activeRef.current = i;
    setActive(i);
    place(targetFor(stops[i], sizeRef.current.w, sizeRef.current.h, cardHeight()).cam);
    setLanded(i);

    const ro = new ResizeObserver(() => {
      const before = sizeRef.current;
      measure();
      if (before.w === sizeRef.current.w && before.h === sizeRef.current.h) return;
      stopFlight();
      const k = activeRef.current;
      place(targetFor(stops[k], sizeRef.current.w, sizeRef.current.h, cardHeight()).cam);
      setLanded(k);
    });
    ro.observe(stage);
    return () => {
      ro.disconnect();
      stopFlight();
    };
  }, [indexFromScroll, place, stopFlight, stops, cardHeight]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setActive(indexFromScroll());
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [indexFromScroll]);

  // Fly whenever the stop changes.
  useEffect(() => {
    if (activeRef.current === active) return;
    activeRef.current = active;
    setLanded(-1);
    fly(active);
  }, [active, fly]);

  // Arrow keys step through the stops while the map is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      const track = trackRef.current;
      if (!track) return;
      const r = track.getBoundingClientRect();
      if (r.bottom < sizeRef.current.h * 0.6) return;
      const next = e.key === "ArrowDown" || e.key === "ArrowRight";
      const prev = e.key === "ArrowUp" || e.key === "ArrowLeft";
      if (!next && !prev) return;
      const k = activeRef.current;
      if (next && k === last) return; // let the page carry on to the index
      if (prev && k === 0) return;
      e.preventDefault();
      go(k + (next ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, last]);

  // Links elsewhere on the page (the index) can name a stop to fly to.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest<HTMLElement>("a[data-stop]");
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const i = stops.findIndex((st) => st.id === a.dataset.stop);
      if (i < 0) return;
      e.preventDefault();
      go(i);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [go, stops]);

  // The boat only sails while the harbors are in view.
  useEffect(() => {
    const svg = sheetRef.current?.querySelector("svg");
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    if (stops[landed]?.id === "harbors" && !reducedMotion()) svg.unpauseAnimations();
    else {
      svg.pauseAnimations();
      if (reducedMotion()) svg.setCurrentTime(4.5);
    }
  }, [landed, stops]);

  // Keep the card's height at hand: the camera and the leader line use it.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const ro = new ResizeObserver(() => setCardH(card.offsetHeight));
    ro.observe(card);
    setCardH(card.offsetHeight);
    return () => ro.disconnect();
  }, []);

  const mobile = (size?.w ?? 1440) < MOBILE;
  // The card always holds the stop the camera is heading for, so its height
  // is known before the flight; it only shows once the camera has landed.
  const stop = landed > 0 && landed === active ? stops[landed] : undefined;
  const shownStop = stops[Math.max(1, active)];

  // Where the card and its leader line go, once the camera has landed.
  let cardStyle: CSSProperties = {};
  let leader: { x1: number; y1: number; x2: number; y2: number } | undefined;
  let anchor: [number, number] | undefined;
  if (size && stop) {
    const t = targetFor(stop, size.w, size.h, cardH);
    anchor = t.anchor;
    if (!mobile) {
      const top = Math.max(96, Math.min(size.h - cardH - 84, anchor[1] - 80));
      cardStyle = { left: t.cardX, top, width: t.cardW };
      const ly = Math.max(top + 28, Math.min(top + cardH - 28, anchor[1]));
      const toRight = t.cardX > anchor[0];
      leader = {
        x1: anchor[0] + (toRight ? 14 : -14),
        y1: anchor[1],
        x2: toRight ? t.cardX : t.cardX + t.cardW,
        y2: ly,
      };
    }
  }

  const num = (i: number) => String(i).padStart(2, "0");

  return (
    <div className={s.root} data-at={stops[active].id}>
      <div
        ref={trackRef}
        className={s.track}
        style={{ height: `calc(${last * STEP * 100}svh + 100svh + 30svh)` }}
      >
        {stops.map((st, i) => (
          <div
            key={st.id}
            id={`stop-${st.id}`}
            className={s.step}
            style={{ top: `${i * STEP * 100}svh` }}
          />
        ))}
        <div ref={stageRef} className={s.stage}>
          <div className={s.viewport}>
            <div ref={sheetRef} className={s.sheet} style={{ width: W, height: H }}>
              {map}
            </div>
          </div>
          <div className={s.grain} aria-hidden="true" />

          <div ref={hudRef} className={s.hud}>
            {/* The frame: a graduated border with the grid letters */}
            <div className={s.frame} aria-hidden="true">
              <div className={`${s.edge} ${s.edgeTop}`}>
                {COLS.split("").map((c, i) => (
                  <span key={c} style={{ "--i": i } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </div>
              <div className={`${s.edge} ${s.edgeBottom}`} />
              <div className={`${s.edge} ${s.edgeLeft}`}>
                {[1, 2, 3, 4, 5].map((n, i) => (
                  <span key={n} style={{ "--i": i } as CSSProperties}>
                    {n}
                  </span>
                ))}
              </div>
              <div className={`${s.edge} ${s.edgeRight}`} />
            </div>

            <header className={s.brand}>
              <button type="button" onClick={() => go(0)} className={s.brandButton}>
                <span className={s.brandMark} aria-hidden="true" />
                <span>Open Social</span>
              </button>
              <span className={s.brandSub}>Field guide · Sheet 1 of 1</span>
            </header>

            {/* Overview: the map's title block */}
            <section className={s.titleBlock} data-on={active === 0} aria-labelledby="atlas-title">
              <div className={s.tbRule}>
                <span>Open Social</span>
                <span>A proposed standard</span>
              </div>
              <h1 id="atlas-title" className={s.title}>
                Open country<span>.</span>
              </h1>
              <p className={s.subtitle}>A field guide to groups on the open social web.</p>
              <div className={s.tbFoot}>
                <span>Draft edition</span>
                <button type="button" className={s.begin} onClick={() => go(1)}>
                  Begin the tour <span aria-hidden="true">↓</span>
                </button>
              </div>
            </section>

            {/* The legend doubles as the table of contents */}
            <nav
              className={s.legend}
              data-open={legendOpen}
              aria-label="Legend: stops on the map"
              id="atlas-legend"
            >
              <div className={s.legendHead}>
                <span>Legend</span>
                <span className={s.legendKey}>Symbol = meaning</span>
              </div>
              <ol>
                {stops.slice(1).map((st, j) => {
                  const i = j + 1;
                  return (
                    <li key={st.id}>
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-current={active === i ? "step" : undefined}
                      >
                        <span className={s.legendNum}>{num(i)}</span>
                        <LegendSymbol kind={st.legend?.symbol ?? "country"} />
                        <span className={s.legendText}>
                          <span>{st.legend?.name}</span>
                          <span className={s.legendMeans}>= {st.legend?.means}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            <button
              type="button"
              className={s.legendToggle}
              aria-expanded={legendOpen}
              aria-controls="atlas-legend"
              onClick={() => setLegendOpen((o) => !o)}
            >
              {legendOpen ? "Close" : "Legend"}
              {active > 0 && (
                <span className={s.legendToggleNum}>
                  {num(active)}/{num(last)}
                </span>
              )}
            </button>

            {/* Where the camera looks: focus ring, leader line, field note */}
            {anchor && (
              <div
                className={s.focus}
                style={{ left: anchor[0], top: anchor[1] }}
                aria-hidden="true"
              />
            )}
            {leader && (
              <svg className={s.leader} aria-hidden="true">
                <line {...leader} />
                <circle cx={leader.x2} cy={leader.y2} r="3" />
              </svg>
            )}
            <article
              ref={cardRef}
              className={s.card}
              data-on={!!stop}
              data-side={shownStop.side}
              style={cardStyle}
              aria-live="polite"
            >
              <header className={s.cardHead}>
                <span>
                  Stop {num(stops.indexOf(shownStop))} of {num(last)}
                </span>
                <span>
                  Grid {shownStop.grid} · {shownStop.elev} m
                </span>
              </header>
              <div className={s.cardTitleRow}>
                <LegendSymbol kind={shownStop.legend?.symbol ?? "country"} />
                <h2>{shownStop.title}</h2>
              </div>
              <p className={s.cardBody}>{shownStop.body}</p>
              {shownStop.links && (
                <ul className={s.cardLinks}>
                  {shownStop.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} tabIndex={stop ? 0 : -1}>
                        <span className={s.cardLinkLabel}>{l.label}</span>
                        {l.note && <span className={s.cardLinkNote}>{l.note}</span>}
                        <span className={s.cardArrow} aria-hidden="true">
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <footer className={s.cardFoot}>
                <span className={s.cardMeta}>
                  {shownStop.meta.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </span>
                <span className={s.cardNav}>
                  <button
                    type="button"
                    onClick={() => go(activeRef.current - 1)}
                    aria-label="Previous stop"
                    tabIndex={stop ? 0 : -1}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      activeRef.current === last
                        ? document.getElementById("atlas-index")?.scrollIntoView()
                        : go(activeRef.current + 1)
                    }
                    aria-label={active === last ? "Go to the index" : "Next stop"}
                    tabIndex={stop ? 0 : -1}
                  >
                    →
                  </button>
                </span>
              </footer>
            </article>

            {/* Instruments: minimap, compass, scale, position */}
            <div className={s.instruments} aria-hidden="true">
              <div className={s.mini}>
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  width={MINI_W}
                  height={(MINI_W * H) / W}
                  aria-hidden="true"
                >
                  <rect width={W} height={H} fill="#3a8edb" />
                  <g transform="scale(0.5)">
                    <path d={mini} fill="#cfe6ae" fillRule="evenodd" />
                  </g>
                  {stops.slice(1).map((st, i) => (
                    <circle
                      key={st.id}
                      cx={st.focus[0]}
                      cy={st.focus[1]}
                      r={active === i + 1 ? 46 : 26}
                      className={active === i + 1 ? s.miniOn : s.miniDot}
                    />
                  ))}
                </svg>
                <div className={s.miniView} style={{ "--m": MINI } as CSSProperties} />
                <span className={s.miniCaption}>
                  <i />
                  You are here
                </span>
              </div>
              <div className={s.compassScale}>
                <Compass />
                <div className={s.scale}>
                  <div ref={scaleRef} className={s.scaleBar} />
                </div>
              </div>
            </div>
            <span ref={readoutRef} className={s.readout} aria-hidden="true" />
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
