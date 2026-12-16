// Plays the story: draws the shared sky, clouds and host, steps through the scenes in
// src/content/story.ts, and wires the controls. It draws only while something moves, so a paused
// or finished scene costs nothing.

import { STORY_SCENES } from "@/content/story";
import { prefersReducedMotion, subscribeMotion } from "@/lib/motion";
import { at, clamp, el, fl, lerp, type Pt, sa, server, show, st, txt } from "./marks";
import { type CloudPose, type Frame, type Kit, type Live, MAKERS } from "./scenes";

/** A cloud's shapes, from cloudArt, in its own units (about 2.24 wide, centered on 0, 0). */
export interface CloudShape {
  w: number;
  back: string;
  front: readonly [string, string];
  account: { x: number; y: number };
  ring: number;
  dot: number;
  /** Back, middle and front. The far clouds leave them to the page's colors. */
  fills?: readonly [string, string, string];
}

export interface StoryClouds {
  club: CloudShape;
  far: readonly CloudShape[];
}

// Remembered between visits. Off by default when the device asks for less motion.
// The scene is 360 wide, and what has to show runs from 186 to 632 of its height.
const DESIGN_W = 360;
const TOP = 186;
const NEED = 446;

function part<T extends Element>(root: Element, name: string): T {
  const n = root.querySelector<T>(`[data-s="${name}"]`);
  if (!n) throw new Error(`story: no ${name}`);
  return n;
}

export function mountStory(root: HTMLElement, clouds: StoryClouds): () => void {
  const story = part<HTMLElement>(root, "story");
  const svg = part<SVGSVGElement>(root, "scene");
  const bars = part<HTMLElement>(root, "bars");
  const count = part<HTMLElement>(root, "count");
  const pp = part<HTMLButtonElement>(root, "pp");
  const title = part<HTMLElement>(root, "title");
  const subEl = part<HTMLElement>(root, "sub");
  const cap = part<HTMLElement>(root, "cap");
  const tapEl = part<HTMLElement>(root, "tap");
  const hint = part<HTMLElement>(root, "hint");
  const hintText = part<HTMLElement>(root, "hint-text");
  const end = part<HTMLElement>(root, "end");
  const again = part<HTMLButtonElement>(root, "again");
  const dock = part<HTMLElement>(root, "dock");
  const backBtn = part<HTMLButtonElement>(root, "back");
  const nextBtn = part<HTMLButtonElement>(root, "next");
  const chapters = [...root.querySelectorAll<HTMLButtonElement>("[data-go]")];
  const barEls = [...bars.querySelectorAll<HTMLElement>("i")];

  // ------------------------------------------------------------ the shared drawing

  svg.replaceChildren();
  const defs = el("defs", {}, svg);
  const wc = el("clipPath", { id: "story-wc", clipPathUnits: "userSpaceOnUse" }, defs);
  const wcr = Array.from({ length: 4 }, () => el("rect", {}, wc));
  const pat = el(
    "pattern",
    { id: "story-stars", patternUnits: "userSpaceOnUse", width: 600, height: 550 },
    defs,
  );
  el("image", { href: "/night-stars.svg", width: 600, height: 550 }, pat);

  const skyL = el("g", { "clip-path": "url(#story-wc)" }, svg);
  el("rect", { x: -2000, y: -3000, width: 4400, height: 6000, class: "sk" }, skyL);
  el(
    "rect",
    { x: -2000, y: -3000, width: 4400, height: 6000, fill: "url(#story-stars)", class: "night" },
    skyL,
  );

  const drawn = (p: Element, c: CloudShape, id: string) => {
    const g = el("g", {}, p);
    const cp = el("clipPath", { id, clipPathUnits: "userSpaceOnUse" }, defs);
    el("path", { d: c.back }, cp);
    const rules = el("path", { d: c.back, class: "rules" }, g);
    const back = el(
      "path",
      { d: c.back, class: c.fills ? undefined : "far-b", fill: c.fills?.[0] },
      g,
    );
    const clip = el("g", { "clip-path": `url(#${id})` }, g);
    const mid = el(
      "path",
      { d: c.front[0], class: c.fills ? undefined : "far-m", fill: c.fills?.[1] },
      clip,
    );
    const front = el(
      "path",
      { d: c.front[1], class: c.fills ? undefined : "far-f", fill: c.fills?.[2] },
      clip,
    );
    const ring = el(
      "circle",
      { cx: c.account.x, cy: c.account.y, r: c.ring, class: "acct-ring" },
      g,
    );
    const dot = el("circle", { cx: c.account.x, cy: c.account.y, r: c.dot, class: "sk" }, g);
    return { g, back, mid, front, ring, dot, rules, c };
  };

  const FAR_AT = [
    { x: 30, y: 228, w: 66, v: 4.2 },
    { x: 250, y: 300, w: 48, v: 3.1 },
    { x: 140, y: 420, w: 74, v: 3.6 },
    { x: 330, y: 520, w: 52, v: 2.8 },
  ];
  const far = FAR_AT.map((f, i) => {
    const k = drawn(skyL, clouds.far[[0, 1, 2, 1][i]], `story-far${i}`);
    sa(k.g, "opacity", 0.5);
    for (const n of [k.ring, k.dot, k.rules]) show(n, 0);
    return { ...f, k };
  });
  const club = drawn(skyL, clouds.club, "story-club");
  const field = el("rect", { x: -2000, y: 470, width: 4400, height: 4000, class: "fd" }, skyL);

  const wl = el("g", {}, svg);
  const ov = el("g", {}, svg);
  const thread = el("path", { class: "thread" }, ov);
  const host = server(ov, "Group host", "t-p");
  const name = el("g", {}, ov);
  txt(name, 0, 0, "Overdue Book Club", "t-p t-b", "middle", 13);
  txt(name, 0, 15, "@overduebooks.example", "t-ps", "middle");
  const ol = el("g", {}, svg);

  const C = clouds.club;
  const kit: Kit = {
    acct: (cl) => {
      const k = cl.w / C.w;
      return [cl.x + C.account.x * k, cl.y + C.account.y * k];
    },
    onCloud: (cl, u) => {
      const k = cl.w / C.w;
      return [cl.x + u[0] * k, cl.y + u[1] * k];
    },
  };

  // The rules ring the back sheet at an even gap. Scaling about the cloud's own origin would
  // throw it off to one side, so it scales about the middle of the sheet's box, once it can
  // be measured.
  let rulesFit = false;
  const f4 = (n: number) => n.toFixed(4);
  const fitRules = () => {
    const b = club.back.getBBox();
    if (!b.width) return false;
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const sx = (b.width + 0.22) / b.width;
    const sy = (b.height + 0.18) / b.height;
    sa(
      club.rules,
      "transform",
      `translate(${f4(cx)} ${f4(cy)}) scale(${f4(sx)} ${f4(sy)}) translate(${f4(-cx)} ${f4(-cy)})`,
    );
    return true;
  };

  // Seconds of play since the page opened, for the clouds that drift whatever the scene does.
  let T = 0;
  const drawCloud = (cl: CloudPose | null | undefined) => {
    const o = cl ? (cl.o ?? 1) : 0;
    show(club.g, o);
    if (!cl || o <= 0) return;
    const k = cl.w / C.w;
    at(club.g, cl.x, cl.y + Math.sin(T * 0.7) * 1.6, k);
    const rise = cl.rise ?? [1, 1, 1];
    const hi = cl.hi ?? [1, 1, 1, 1];
    sa(club.back, "transform", `translate(0 ${fl((1 - rise[0]) * 0.9)})`);
    sa(club.mid, "transform", `translate(0 ${fl((1 - rise[1]) * 0.9)})`);
    sa(club.front, "transform", `translate(0 ${fl((1 - rise[2]) * 0.9)})`);
    sa(club.back, "opacity", hi[0]);
    sa(club.mid, "opacity", hi[1]);
    sa(club.front, "opacity", hi[2]);
    const dy = fl((1 - rise[2]) * 0.9);
    for (const n of [club.ring, club.dot]) {
      sa(n, "transform", `translate(0 ${dy})`);
      sa(n, "opacity", hi[3]);
    }
    show(club.rules, cl.rules ?? 0);
    if ((cl.rules ?? 0) > 0 && !rulesFit) rulesFit = fitRules();
    sa(club.rules, "stroke-dashoffset", fl(-T * 0.03));
  };

  // ------------------------------------------------------------ the player

  let reduce = prefersReducedMotion();
  let idx = 0;
  let t = 0;
  let live: Live = { draw: () => ({ clips: [] }) };
  let playing = !reduce;
  // Stepping while paused plays that one scene and stops at its end.
  let stepping = false;
  let holding = false;
  let dirty = true;
  let last = performance.now();
  let raf = 0;

  const fit = () => {
    const sr = story.getBoundingClientRect();
    if (!sr.width || !sr.height) return;
    const capB = cap.offsetTop + cap.offsetHeight + 6;
    // The dock floats over the story on a phone, and sits under it on a wide screen.
    const dr = dock.getBoundingClientRect();
    const floor = dr.top < sr.bottom - 1 ? dr.top - sr.top : sr.height - 14;
    const avail = floor - capB - 10;
    let s = sr.width / DESIGN_W;
    let minX = 0;
    let vbW = DESIGN_W;
    let off: number;
    if (NEED * s <= avail) off = capB + (avail - NEED * s) * 0.4;
    else {
      s = avail / NEED;
      vbW = sr.width / s;
      minX = DESIGN_W / 2 - vbW / 2;
      off = capB;
    }
    sa(svg, "viewBox", `${fl(minX)} ${fl(TOP - off / s)} ${fl(vbW)} ${fl(sr.height / s)}`);
  };

  let subNow = "";
  const setSub = (s: string) => {
    if (subNow === s) return;
    subNow = s;
    subEl.textContent = s;
    if (reduce) return;
    subEl.classList.remove("in");
    void subEl.offsetWidth;
    subEl.classList.add("in");
  };

  const draw = () => {
    const S = STORY_SCENES[idx];
    const F: Frame = live.draw(t);
    const clips = F.clips;
    wcr.forEach((r, i) => {
      const c = clips[i];
      sa(r, "x", c ? fl(c.x) : 0);
      sa(r, "y", c ? fl(c.y) : 0);
      sa(r, "width", c ? fl(Math.max(0, c.w)) : 0);
      sa(r, "height", c ? fl(Math.max(0, c.h)) : 0);
    });
    sa(field, "y", fl(F.hz ?? 470));
    for (const f of far) {
      const x = ((((f.x + T * f.v) % 520) + 520) % 520) - 80;
      at(f.k.g, x, f.y, f.w / f.k.c.w);
    }
    drawCloud(F.cloud);
    const n = F.name;
    show(name, n ? n.o : 0);
    if (n && n.o > 0) at(name, n.x, n.y);
    const h = F.host;
    show(host.g, h ? h.o : 0);
    if (h && h.o > 0) {
      at(host.g, h.x, h.y, h.s ?? 1);
      if (host.label) show(host.label, h.label ? 1 : 0);
    }
    const th = F.thread;
    if (th && th.p > 0.01 && F.cloud) {
      const a: Pt = kit.acct(F.cloud);
      const b = th.to;
      sa(
        thread,
        "d",
        `M${fl(a[0])} ${fl(a[1])}L${fl(lerp(a[0], b[0], th.p))} ${fl(lerp(a[1], b[1], th.p))}`,
      );
      show(thread, 1);
    } else show(thread, 0);
    story.classList.toggle("on-sky", !!F.onSky);

    setSub(live.sub?.() ?? S.subs.reduce((s, [a, w]) => (t >= a ? w : s), S.subs[0][1]));
    const hintOn = !!S.hint && t >= S.hint.t;
    if (hint.hidden === hintOn) hint.hidden = !hintOn;
    if (S.hint && hintOn) st(hintText, S.hint.text);
    barEls.forEach((b, i) => {
      const v = String(i < idx ? 1 : i > idx ? 0 : Math.round(clamp(t / S.dur) * 400) / 400);
      if (b.dataset.p !== v) {
        b.dataset.p = v;
        b.style.setProperty("--p", v);
      }
    });
    story.classList.toggle("paused", !playing && !stepping);
    sa(pp, "aria-label", playing ? "Pause" : "Play");
    sa(pp, "data-state", playing ? "playing" : "paused");
    backBtn.disabled = idx === 0 && t < 0.01;
    // Once a scene has played out, or reached the part to tap, Next fills in: a good time to go on.
    sa(nextBtn, "data-ready", t >= (S.hint ? S.hint.t : S.dur) - 0.001 ? "1" : "0");
    dirty = false;
  };

  const go = (i: number, play?: boolean) => {
    idx = clamp(i, 0, STORY_SCENES.length - 1);
    const S = STORY_SCENES[idx];
    wl.replaceChildren();
    ol.replaceChildren();
    live = MAKERS[S.id](wl, ol, kit);
    // Paused, a scene plays once and holds; with less motion set it opens on its last frame.
    if (play !== undefined) playing = play;
    stepping = !playing && !reduce;
    t = playing || stepping ? 0 : S.dur;
    title.textContent = S.title;
    count.textContent = `${idx + 1} of ${STORY_SCENES.length}`;
    sa(svg, "aria-label", S.alt);
    hint.hidden = true;
    end.hidden = !S.end;
    nextBtn.disabled = idx === STORY_SCENES.length - 1;
    chapters.forEach((c, k) => {
      if (k === idx) c.setAttribute("aria-current", "step");
      else c.removeAttribute("aria-current");
    });
    // history.state is Next's, so it goes back as it was.
    history.replaceState(history.state, "", `#${S.id}`);
    draw();
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const S = STORY_SCENES[idx];
    const moving = (playing || stepping) && !holding && !document.hidden;
    if (moving) {
      T += dt;
      t += dt;
      if (t >= S.dur) {
        if (playing && idx < STORY_SCENES.length - 1) go(idx + 1);
        else {
          t = S.dur;
          playing = stepping = false;
          dirty = true;
        }
      }
    }
    if (moving || dirty) draw();
    raf = requestAnimationFrame(frame);
  };

  const on = () => {
    if (idx < STORY_SCENES.length - 1) go(idx + 1);
    else {
      t = STORY_SCENES[idx].dur;
      dirty = true;
    }
  };
  const back = () => {
    go(Math.max(0, idx - 1));
  };

  const off: (() => void)[] = [];
  const listen = <E extends Event = Event>(n: EventTarget, type: string, fn: (e: E) => void) => {
    const f = fn as EventListener;
    n.addEventListener(type, f);
    off.push(() => n.removeEventListener(type, f));
  };

  // Tap the right of the story to go on, the left to go back; hold to pause.
  let downAt = 0;
  let holdTimer = 0;
  listen<PointerEvent>(tapEl, "pointerdown", (e) => {
    downAt = performance.now();
    holdTimer = window.setTimeout(() => {
      holding = true;
      story.classList.add("paused");
    }, 220);
    tapEl.setPointerCapture(e.pointerId);
  });
  const up = (e: PointerEvent, cancel: boolean) => {
    clearTimeout(holdTimer);
    if (holding) {
      holding = false;
      dirty = true;
      return;
    }
    if (cancel || performance.now() - downAt > 600) return;
    const r = story.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) back();
    else on();
  };
  listen<PointerEvent>(tapEl, "pointerup", (e) => up(e, false));
  listen<PointerEvent>(tapEl, "pointercancel", (e) => up(e, true));

  listen(nextBtn, "click", on);
  listen(backBtn, "click", back);
  listen<MouseEvent>(bars, "click", (e) => {
    const r = bars.getBoundingClientRect();
    go(Math.floor(clamp((e.clientX - r.left) / r.width, 0, 0.999) * STORY_SCENES.length));
  });
  for (const c of chapters) listen(c, "click", () => go(Number(c.dataset.go)));
  listen(pp, "click", () => {
    if (!playing && t >= STORY_SCENES[idx].dur) t = 0;
    playing = !playing;
    stepping = false;
    dirty = true;
  });
  listen(again, "click", (e) => {
    e.stopPropagation();
    go(0, true);
  });
  listen(svg, "click", (e) => {
    const h = (e.target as Element).closest<SVGElement>("[data-hot]");
    const S = STORY_SCENES[idx];
    const k = h?.dataset.hot;
    if (!k || !live.tap) return;
    live.tap(k);
    playing = stepping = false;
    const rest = S.hint ? S.hint.t : S.dur;
    if (t < rest) t = rest;
    draw();
  });
  // Arrow keys step through, unless focus is somewhere they mean something else.
  listen<KeyboardEvent>(document, "keydown", (e) => {
    const a = document.activeElement;
    if (a && a !== document.body && !root.contains(a)) return;
    if (e.key === "ArrowRight") on();
    else if (e.key === "ArrowLeft") back();
  });
  off.push(
    subscribeMotion(() => {
      reduce = prefersReducedMotion();
      go(idx, !reduce);
    }),
  );
  const ro = new ResizeObserver(() => {
    fit();
    dirty = true;
  });
  ro.observe(story);
  ro.observe(dock);
  off.push(() => ro.disconnect());
  listen(document, "visibilitychange", () => {
    last = performance.now();
  });
  document.fonts?.ready.then(() => {
    fit();
    dirty = true;
  });

  const start = STORY_SCENES.findIndex((s) => `#${s.id}` === location.hash);
  fit();
  go(Math.max(0, start));
  raf = requestAnimationFrame((n) => {
    last = n;
    raf = requestAnimationFrame(frame);
  });

  // For checking a scene at a moment in tests: __storySeek(scene, seconds).
  const w = window as unknown as { __storySeek?: (i: number, s: number) => void };
  w.__storySeek = (i, s) => {
    go(i, false);
    t = s;
    T = s;
    draw();
  };

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(holdTimer);
    for (const f of off) f();
    w.__storySeek = undefined;
    svg.replaceChildren();
  };
}
