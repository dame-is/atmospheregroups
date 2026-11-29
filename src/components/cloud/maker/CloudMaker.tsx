"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Cloud } from "@/components/cloud/Cloud";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import {
  CLOUD_PRESETS,
  CLOUD_SWATCHES,
  type CloudPreset,
  CLOUD_MAKER as COPY,
  cloudSays,
  GROUND_NAMES,
  layerName,
  SCHEME_NAMES,
} from "@/content/cloud-maker";
import { isHex, rgbOf } from "./color";
import { Engine, LAYERS, type Look, PLUMES } from "./engine";
import s from "./maker.module.css";
import {
  behind,
  GROUNDS,
  type Ground,
  rulesOn,
  SCHEMES,
  type Scheme,
  SITE_FADE,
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
};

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

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The engine, and a way to have it drawn again, once it's set up.
  const live = useRef<{ engine: Engine; redraw: () => void } | null>(null);
  const lookRef = useRef(look);
  lookRef.current = look;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (still === null || !stage || !canvas) return;
    const engine = new Engine(canvas);
    let inView = true;
    let pageVisible = document.visibilityState === "visible";
    let gone = false;
    let raf = 0;
    let last = 0;

    // Paused and come to rest, there's nothing to draw until something changes.
    const running = () =>
      !still && !gone && inView && pageVisible && (aliveRef.current || !engine.quiet);
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      engine.step(dt / 1000, false, aliveRef.current);
      if (running()) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    // Moving, it's drawn every frame; still, once whenever something changes.
    const redraw = () => {
      if (gone) return;
      if (still) engine.step(0, true);
      else if (running() && !raf) raf = requestAnimationFrame(frame);
    };

    const measure = () => {
      engine.resize(stage.clientWidth, stage.clientHeight);
      if (still) engine.step(0, true);
      else if (!raf) engine.step(0, false, aliveRef.current);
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
    engine.set(lookRef.current, still);
    live.current = { engine, redraw };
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
            } as CSSProperties
          }
          onPointerMove={(e) => lean(e.clientX)}
          onPointerLeave={() => lean(null)}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={cloudSays(made.plumes, made.layers, made.ground)}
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
              label={cloudSays(START.plumes, START.layers, START.ground)}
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
