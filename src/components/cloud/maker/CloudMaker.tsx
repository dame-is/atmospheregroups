"use client";

import {
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Cloud } from "@/components/cloud/Cloud";
import { lobesFor } from "@/components/directions/liftoff/clouds";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import {
  CLOUD_FAR_OWN,
  CLOUD_PRESETS,
  CLOUD_SWATCHES,
  type CloudPreset,
  CLOUD_MAKER as COPY,
  cloudSays,
  FAR_COLOR_NAMES,
  type FarColor,
  GROUND_NAMES,
  layerName,
  SCHEME_NAMES,
} from "@/content/cloud-maker";
import { isHex, rgbOf } from "./color";
import {
  boxOf,
  Engine,
  LAYERS,
  type Look,
  MOVED_MOST,
  PLUMES,
  type View,
  ZOOM_MOST,
} from "./engine";
import { Distance, FAR_MOST, type Far, type Kept } from "./far";
import s from "./maker.module.css";
import {
  behind,
  GROUNDS,
  type Ground,
  PAPER,
  rulesOn,
  SCHEMES,
  type Scheme,
  SITE_FADE,
  STRIP,
  sheetColors,
  stripOf,
} from "./palette";
import { type Scene, savePng, saveSvg } from "./save";

// The cloud maker: one of the site's clouds on a stage, and everything about
// it to change beside it. The cloud is drawn and moved by engine.ts, colored
// by palette.ts and saved by save.ts; this is the page's part, the stage and
// the controls. Its words are in src/content/cloud-maker.ts.
//
// The cloud keeps moving while it's on screen: it breathes and sways, and
// goes from one shape to the next as a control is moved. So that nothing
// goes on moving with no way to stop it, the stage has a Pause, which stops
// the cloud's own movement; it still changes shape when it's asked to. With
// reduced motion it's drawn where it should be, once each time something
// changes, and there's nothing to pause.

// What the reader has made. The engine is handed the colors it works out to.
interface Made {
  seed: number;
  plumes: number;
  layers: number;
  size: number;
  /** The front sheet's color. */
  base: string;
  scheme: Scheme;
  fade: number;
  /** Sheets colored by hand, front to back. */
  pins: (string | null)[];
  ground: Ground;
  /** The reader's own color to go behind it, for the ground that's theirs. */
  own: string;
  /** Whether the grid's rules are drawn over what's behind it. */
  grid: boolean;
  dot: boolean;
  /** The clouds in the distance: how many, which arrangement, how far off
   *  and how faded, 0 to 1, and what color they are. */
  far: number;
  farSeed: number;
  farOff: number;
  farHaze: number;
  farColor: FarColor;
  /** Whether they keep clear of the cloud, and by how much room at least,
   *  as a share of the stage's height. */
  farClear: boolean;
  farRoom: number;
  /** How the picture is framed: how far it's zoomed in, 1 for all of it, and
   *  how far it's moved across the frame and down it, as shares of the frame. */
  zoom: number;
  movedX: number;
  movedY: number;
}

// The book club's cloud, as Liftoff draws it out under the sky, over the
// horizon every page ends on, ruled the way Liftoff rules its own colors.
const START: Made = {
  seed: 40,
  plumes: 5,
  layers: 3,
  size: 0.74,
  base: "#eeb111",
  scheme: "mono",
  fade: SITE_FADE,
  pins: [],
  ground: "horizon",
  own: "#9abcff",
  grid: true,
  dot: true,
  far: 0,
  farSeed: 3,
  farOff: 0.6,
  farHaze: 0.55,
  farColor: "same",
  farClear: true,
  farRoom: 0.05,
  zoom: 1,
  movedX: 0,
  movedY: 0,
};

const moved = (v: number) => Math.min(MOVED_MOST, Math.max(-MOVED_MOST, v));

const FAR_COLORS: readonly FarColor[] = ["same", "paper", "own"];

// The grounds with a name, each a chip. The reader's own is the picker after them.
const NAMED = GROUNDS.filter((g) => g !== "custom");

// Day or night, off <html>, where the theme switch keeps it (ThemeToggle.tsx).
function watchTheme(change: () => void) {
  const watch = new MutationObserver(change);
  watch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
}
const isNight = () => document.documentElement.getAttribute("data-theme") === "dark";

// How many of the page's columns the stage takes, which is how many its rules
// mark off (maker.module.css). The page's columns are measured off the grid
// drawn behind every page (.site-grid, GridLight.tsx).
function columnsOf(stage: HTMLElement): number {
  const [first, second] = document.querySelectorAll<HTMLElement>(".site-grid span");
  const column = first && second ? second.offsetLeft - first.offsetLeft : 0;
  return column > 0 ? Math.max(1, Math.round(stage.clientWidth / column)) : 8;
}

export function CloudMaker() {
  const [made, setMade] = useState<Made>(START);
  const change = (next: Partial<Made>) => setMade((m) => ({ ...m, ...next }));
  const night = useSyncExternalStore(watchTheme, isNight, () => false);
  // Null until the page knows (useReducedMotion.ts).
  const still = useReducedMotion();
  // Whether the cloud's own movement is on, or paused.
  const [alive, setAlive] = useState(true);
  const aliveRef = useRef(alive);
  aliveRef.current = alive;

  const ground = behind(made.ground, night, made.own);
  const rules = rulesOn(ground);
  const view: View = useMemo(
    () => ({ zoom: made.zoom, x: made.movedX, y: made.movedY }),
    [made.zoom, made.movedX, made.movedY],
  );
  // Where the top of the strip of field is in the frame, as a share of its
  // height, since the strip is the page's to draw (maker.module.css) and the
  // rest of the picture the canvases'.
  const stripTop = Math.min(1.01, Math.max(0, 0.5 + view.y + (0.5 - STRIP) * view.zoom));
  // Whether a saved picture has what's behind the cloud in it, or the cloud alone.
  const [whole, setWhole] = useState(true);
  // Read as it's saved, since how many columns the stage takes goes by the screen.
  const scene = (): Scene | null =>
    whole
      ? {
          ground,
          strip: stripOf(made.ground, night),
          rules: made.grid ? rules : null,
          columns: stageRef.current ? columnsOf(stageRef.current) : 8,
          far: live.current?.distance.stills() ?? { width: 0, clouds: [] },
          view,
        }
      : null;
  const colors = useMemo(
    () =>
      sheetColors(
        { base: made.base, scheme: made.scheme, fade: made.fade, pins: made.pins },
        made.layers,
        ground,
      ),
    [made.base, made.scheme, made.fade, made.pins, made.layers, ground],
  );
  const look: Look = useMemo(
    () => ({
      seed: made.seed,
      plumes: made.plumes,
      layers: made.layers,
      size: made.size,
      colors,
      dot: made.dot,
    }),
    [made.seed, made.plumes, made.layers, made.size, made.dot, colors],
  );

  // The clouds in the distance, and each one's three sheets' colors before
  // any haze: the cloud's own back, middle and front, or paper white, or one
  // of the site's colors each, fading the way the site's clouds do.
  const far: Far = useMemo(
    () => ({
      count: made.far,
      seed: made.farSeed,
      off: made.farOff,
      haze: made.farHaze,
      dot: made.dot,
      clear: made.farClear ? made.farRoom : null,
    }),
    [made.far, made.farSeed, made.farOff, made.farHaze, made.dot, made.farClear, made.farRoom],
  );
  // The cloud itself, for them to keep clear of: how wide and tall its shape
  // is, and how big it's drawn.
  const kept: Kept = useMemo(() => {
    const { width, hh } = boxOf(lobesFor(0, made.seed, made.plumes));
    return { width, hh, size: made.size };
  }, [made.seed, made.plumes, made.size]);
  const tints = useMemo(() => {
    const faded = (base: string) =>
      sheetColors({ base, scheme: "mono", fade: SITE_FADE, pins: [] }, 3, ground);
    if (made.farColor === "paper") return [faded(PAPER)];
    if (made.farColor === "own") return CLOUD_FAR_OWN.map(faded);
    const last = colors.length - 1;
    return [[colors[0], colors[Math.floor(last / 2)], colors[last]]];
  }, [made.farColor, colors, ground]);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const farRef = useRef<HTMLCanvasElement>(null);
  // The engine, the clouds in the distance, and a way to have them drawn
  // again, once they're set up.
  const live = useRef<{
    engine: Engine;
    distance: Distance;
    redraw: (now?: boolean) => void;
  } | null>(null);
  const lookRef = useRef(look);
  lookRef.current = look;
  const behindRef = useRef({ far, tints, ground, kept, view });
  behindRef.current = { far, tints, ground, kept, view };

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const farCanvas = farRef.current;
    if (still === null || !stage || !canvas || !farCanvas) return;
    const engine = new Engine(canvas);
    const distance = new Distance(farCanvas);
    // The clouds in the distance, then the cloud, moved on and drawn.
    const step = (dt: number, held: boolean) => {
      distance.step(dt, held, aliveRef.current);
      engine.step(dt, held, aliveRef.current);
    };
    let inView = true;
    let pageVisible = document.visibilityState === "visible";
    let gone = false;
    let raf = 0;
    let last = 0;

    // Paused and come to rest, there's nothing to draw until something changes.
    const running = () =>
      !still &&
      !gone &&
      inView &&
      pageVisible &&
      (aliveRef.current || !engine.quiet || !distance.quiet);
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      step(dt / 1000, false);
      if (running()) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    // Moving, it's drawn every frame; still, once whenever something changes.
    // Paused and at rest it isn't being drawn at all, so a change that moves
    // nothing in it, the frame's, says to draw it `now`.
    const redraw = (now = false) => {
      if (gone) return;
      if (still) step(0, true);
      else if (running() && !raf) raf = requestAnimationFrame(frame);
      else if (now && !raf) step(0, false);
    };

    const measure = () => {
      engine.resize(stage.clientWidth, stage.clientHeight);
      distance.resize(stage.clientWidth, stage.clientHeight);
      if (still) step(0, true);
      else if (!raf) step(0, false);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      redraw();
    });
    io.observe(stage);
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      redraw();
    };
    document.addEventListener("visibilitychange", onVisibility);

    engine.resize(stage.clientWidth, stage.clientHeight);
    distance.resize(stage.clientWidth, stage.clientHeight);
    engine.set(lookRef.current, still);
    const at = behindRef.current;
    engine.setView(at.view);
    distance.setView(at.view);
    distance.set(at.far, at.tints, at.ground, at.kept, still);
    live.current = { engine, distance, redraw };
    redraw();

    return () => {
      gone = true;
      live.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [still]);

  // Whatever changes, the cloud is told, and goes there.
  useEffect(() => {
    const now = live.current;
    if (!now) return;
    now.engine.set(look, still === true);
    now.redraw();
  }, [look, still]);

  // And so are the clouds in the distance.
  useEffect(() => {
    const now = live.current;
    if (!now) return;
    now.distance.set(far, tints, ground, kept, still === true);
    now.redraw();
  }, [far, tints, ground, kept, still]);

  // And both are told how the picture is framed.
  useEffect(() => {
    const now = live.current;
    if (!now) return;
    now.engine.setView(view);
    now.distance.setView(view);
    now.redraw(true);
  }, [view]);

  // Paused or playing again, the picture is drawn until it's caught up.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `alive` is read from its ref; this only has to run when it changes
  useEffect(() => {
    live.current?.redraw();
  }, [alive]);

  // The sheets in front lean toward a mouse over the stage.
  const lean = (x: number | null) => {
    const stage = stageRef.current;
    if (!stage || !live.current) return;
    const box = stage.getBoundingClientRect();
    live.current.engine.point(x === null ? 0 : (x - box.left) / box.width - 0.5);
    live.current.redraw();
  };

  // The picture is moved in its frame by dragging it, with a mouse or a pen.
  // A finger on the stage scrolls the page, so on a touch screen it's moved
  // with the sliders.
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.dragging = "";
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const pull = (e: ReactPointerEvent<HTMLDivElement>) => {
    lean(e.clientX);
    const from = drag.current;
    if (!from || from.id !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - from.x) / box.width;
    const dy = (e.clientY - from.y) / box.height;
    drag.current = { id: from.id, x: e.clientX, y: e.clientY };
    setMade((m) => ({ ...m, movedX: moved(m.movedX + dx), movedY: moved(m.movedY + dy) }));
  };
  const drop = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
  };
  const framed = made.zoom !== 1 || made.movedX !== 0 || made.movedY !== 0;

  const pinned = made.pins.slice(0, made.layers).some(Boolean);
  const pin = (fromFront: number, color: string) => {
    if (!isHex(color)) return;
    setMade((m) => {
      const pins = Array.from({ length: LAYERS.max }, (_, j) => m.pins[j] ?? null);
      pins[fromFront] = color.toLowerCase();
      return { ...m, pins };
    });
  };
  const wear = (p: CloudPreset) =>
    change({ base: p.base, scheme: p.scheme, fade: p.fade, ground: p.ground, pins: [] });
  const wearing = (p: CloudPreset) =>
    !pinned &&
    made.base === p.base &&
    made.scheme === p.scheme &&
    made.fade === p.fade &&
    made.ground === p.ground;

  // Front to back, as the list of each layer's color has them.
  const fromFront = [...colors].reverse();

  return (
    <div className={s.maker}>
      <div className={s.stageWrap}>
        <div
          ref={stageRef}
          className={s.stage}
          data-ground={made.ground}
          data-grid={made.grid ? "" : undefined}
          style={
            {
              "--own": made.own,
              "--rule-on": `rgb(${rgbOf(rules.color).join(" ")} / ${rules.strength})`,
              "--strip-top": stripTop,
            } as CSSProperties
          }
          onPointerDown={grab}
          onPointerMove={pull}
          onPointerUp={drop}
          onPointerCancel={drop}
          onPointerLeave={() => lean(null)}
        >
          {/* The clouds in the distance, under the cloud. They're told of in
              the cloud's own label, so this one is kept from screen readers. */}
          <div aria-hidden="true">
            <canvas ref={farRef} />
          </div>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={cloudSays(made.plumes, made.layers, made.ground, made.far)}
          />
          {still === false && (
            <button type="button" className={s.hold} onClick={() => setAlive((a) => !a)}>
              {alive ? COPY.pause : COPY.play}
            </button>
          )}
          {/* Without scripts nothing draws the cloud or moves the controls, so
              the cloud it starts as stands here, drawn the still way. */}
          <noscript>
            <Cloud
              className={s.fallback}
              members={58}
              seed={START.seed}
              on="sky"
              tint={START.base}
              label={cloudSays(START.plumes, START.layers, START.ground, START.far)}
            />
          </noscript>
        </div>
        <noscript>
          <p className={s.note}>{COPY.noScript}</p>
        </noscript>
      </div>

      <div className={s.panel}>
        <Group title={COPY.shape}>
          <Slider
            label={COPY.plumes}
            value={made.plumes}
            min={PLUMES.min}
            max={PLUMES.max}
            onChange={(plumes) => change({ plumes })}
          />
          <Slider
            label={COPY.layers}
            value={made.layers}
            min={LAYERS.min}
            max={LAYERS.max}
            onChange={(layers) => change({ layers })}
          />
          <Slider
            label={COPY.size}
            value={Math.round(made.size * 100)}
            min={35}
            max={100}
            show={false}
            onChange={(size) => change({ size: size / 100 })}
          />
          <div className={s.row}>
            <button
              type="button"
              className="btn"
              onClick={() => change({ seed: Math.floor(Math.random() * 1e6) })}
            >
              {COPY.shuffle}
            </button>
            <label className={s.check}>
              <input
                type="checkbox"
                checked={made.dot}
                onChange={(e) => change({ dot: e.target.checked })}
              />
              <span>{COPY.dot}</span>
            </label>
          </div>
        </Group>

        <Group title={COPY.color}>
          <Field label={COPY.presets}>
            <div className={s.presets}>
              {CLOUD_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className={s.preset}
                  aria-pressed={wearing(p)}
                  onClick={() => wear(p)}
                >
                  <Chip preset={p} night={night} />
                  {p.name}
                </button>
              ))}
            </div>
          </Field>

          <Field label={COPY.base}>
            <div className={s.swatches}>
              {CLOUD_SWATCHES.map(({ name, color }) => (
                <button
                  key={color}
                  type="button"
                  className={s.swatch}
                  style={{ "--c": color } as CSSProperties}
                  aria-pressed={made.base === color}
                  aria-label={name}
                  title={name}
                  onClick={() => change({ base: color })}
                />
              ))}
              <label
                className={s.picker}
                data-on={CLOUD_SWATCHES.some((w) => w.color === made.base) ? undefined : ""}
              >
                <span className="visually-hidden">{COPY.pick}</span>
                <input
                  type="color"
                  value={made.base}
                  onChange={(e) => isHex(e.target.value) && change({ base: e.target.value })}
                />
              </label>
            </div>
          </Field>

          <Choice
            label={COPY.scheme}
            value={made.scheme}
            options={SCHEMES}
            names={SCHEME_NAMES}
            onChange={(scheme) => change({ scheme })}
          />

          <Slider
            label={COPY.fade}
            value={Math.round(made.fade * 100)}
            min={0}
            max={85}
            show={false}
            onChange={(fade) => change({ fade: fade / 100 })}
          />

          <Field label={COPY.each}>
            <div className={s.each}>
              {fromFront.map((color, j) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the layers are counted from the front, and that's what each one is
                <label key={j} className={s.layer} data-pinned={made.pins[j] ? "" : undefined}>
                  <input type="color" value={color} onChange={(e) => pin(j, e.target.value)} />
                  <span>{layerName(j, made.layers)}</span>
                </label>
              ))}
            </div>
            {pinned && (
              <button type="button" className={s.text} onClick={() => change({ pins: [] })}>
                {COPY.unpin}
              </button>
            )}
          </Field>
        </Group>

        <Group title={COPY.ground}>
          <Choice
            label={COPY.ground}
            hideLabel
            value={made.ground}
            options={NAMED}
            names={GROUND_NAMES}
            onChange={(g) => change({ ground: g })}
          >
            <label
              className={s.picker}
              data-on={made.ground === "custom" ? "" : undefined}
              style={
                made.ground === "custom" ? ({ background: made.own } as CSSProperties) : undefined
              }
              title={GROUND_NAMES.custom}
            >
              <span className="visually-hidden">{GROUND_NAMES.custom}</span>
              <input
                type="color"
                value={made.own}
                onClick={() => change({ ground: "custom" })}
                onChange={(e) =>
                  isHex(e.target.value) && change({ ground: "custom", own: e.target.value })
                }
              />
            </label>
          </Choice>
          <label className={s.check}>
            <input
              type="checkbox"
              checked={made.grid}
              onChange={(e) => change({ grid: e.target.checked })}
            />
            <span>{COPY.grid}</span>
          </label>
        </Group>

        <Group title={COPY.distance}>
          <Slider
            label={COPY.farCount}
            value={made.far}
            min={0}
            max={FAR_MOST}
            onChange={(n) => change({ far: n })}
          />
          {made.far > 0 && (
            <>
              <Slider
                label={COPY.farOff}
                value={Math.round(made.farOff * 100)}
                min={0}
                max={100}
                show={false}
                onChange={(v) => change({ farOff: v / 100 })}
              />
              <Slider
                label={COPY.farHaze}
                value={Math.round(made.farHaze * 100)}
                min={0}
                max={90}
                show={false}
                onChange={(v) => change({ farHaze: v / 100 })}
              />
              <Choice
                label={COPY.farColor}
                value={made.farColor}
                options={FAR_COLORS}
                names={FAR_COLOR_NAMES}
                onChange={(farColor) => change({ farColor })}
              />
              <label className={s.check}>
                <input
                  type="checkbox"
                  checked={made.farClear}
                  onChange={(e) => change({ farClear: e.target.checked })}
                />
                <span>{COPY.farClear}</span>
              </label>
              {made.farClear && (
                <Slider
                  label={COPY.farRoom}
                  value={Math.round(made.farRoom * 100)}
                  min={0}
                  max={16}
                  show={false}
                  onChange={(v) => change({ farRoom: v / 100 })}
                />
              )}
              <div className={s.row}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => change({ farSeed: Math.floor(Math.random() * 1e6) })}
                >
                  {COPY.farShuffle}
                </button>
              </div>
            </>
          )}
        </Group>

        <Group title={COPY.frame}>
          <Slider
            label={COPY.zoom}
            value={Math.round(made.zoom * 100)}
            min={100}
            max={ZOOM_MOST * 100}
            show={false}
            onChange={(v) => change({ zoom: v / 100 })}
          />
          <Slider
            label={COPY.across}
            value={Math.round(made.movedX * 100)}
            min={-MOVED_MOST * 100}
            max={MOVED_MOST * 100}
            show={false}
            onChange={(v) => change({ movedX: v / 100 })}
          />
          <Slider
            label={COPY.upDown}
            value={Math.round(-made.movedY * 100)}
            min={-MOVED_MOST * 100}
            max={MOVED_MOST * 100}
            show={false}
            onChange={(v) => change({ movedY: -v / 100 })}
          />
          <p className={`${s.note} ${s.fine}`}>{COPY.dragHint}</p>
          {framed && (
            <button
              type="button"
              className={s.text}
              onClick={() => change({ zoom: 1, movedX: 0, movedY: 0 })}
            >
              {COPY.center}
            </button>
          )}
        </Group>

        <Group title={COPY.save}>
          <div className={s.row}>
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => saveSvg(look, scene(), COPY.file)}
            >
              {COPY.svg}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => void savePng(look, scene(), COPY.file)}
            >
              {COPY.png}
            </button>
          </div>
          <label className={s.check}>
            <input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} />
            <span>{COPY.whole}</span>
          </label>
          <p className={s.note}>{whole ? COPY.savedWhole : COPY.savedAlone}</p>
          <button type="button" className={s.text} onClick={() => setMade(START)}>
            {COPY.reset}
          </button>
        </Group>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.group}>
      <h2 className={s.groupTitle}>{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className={s.field}>
      <legend className={s.label}>{label}</legend>
      {children}
    </fieldset>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  show = true,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Whether the number is worth showing beside the name. */
  show?: boolean;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className={s.field}>
      <label className={s.label} htmlFor={id}>
        {label}
        {show && <span className={s.value}>{value}</span>}
      </label>
      <input
        id={id}
        className={s.range}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        style={{ "--at": (value - min) / (max - min) } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

// One of a few, as radio buttons drawn as ruled chips.
function Choice<T extends string>({
  label,
  hideLabel,
  value,
  options,
  names,
  onChange,
  children,
}: {
  label: string;
  hideLabel?: boolean;
  value: T;
  options: readonly T[];
  names: Record<T, string>;
  onChange: (value: T) => void;
  /** Something more at the end of the row: a picker, for a choice of one's own. */
  children?: ReactNode;
}) {
  const name = useId();
  return (
    <fieldset className={s.choice}>
      <legend className={hideLabel ? "visually-hidden" : s.label}>{label}</legend>
      <div className={s.chips}>
        {options.map((option) => (
          <label key={option} className={s.chip}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span>{names[option]}</span>
          </label>
        ))}
        {children}
      </div>
    </fieldset>
  );
}

// A ready-made palette at a glance: its three sheets' colors on its ground.
function Chip({ preset, night }: { preset: CloudPreset; night: boolean }) {
  const ground = behind(preset.ground, night, "");
  const colors = sheetColors(
    { base: preset.base, scheme: preset.scheme, fade: preset.fade, pins: [] },
    3,
    ground,
  );
  return (
    <span className={s.sample} style={{ background: ground }} aria-hidden="true">
      {colors.map((color, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: three sheets, back to front
        <i key={i} style={{ background: color }} />
      ))}
    </span>
  );
}
