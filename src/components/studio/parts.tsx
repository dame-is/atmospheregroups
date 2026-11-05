"use client";

// The studio's controls: a panel per part of the mark, segmented choices,
// sliders and the visual pickers. Choices are real radio inputs, so arrow
// keys move between them.

import { type ReactNode, useId } from "react";
import { Icon } from "@/components/Icon";
import { Mark } from "@/components/mark/Mark";
import { SHAPE_IDS, SHAPE_LABEL, type ShapeId, shapePath } from "@/components/mark/shapes";
import {
  BG_LABEL,
  BGS,
  type BgId,
  type Colors,
  FONT_IDS,
  type FontId,
  font,
  type MarkSpec,
  PALETTES,
  type Palette,
} from "@/components/mark/spec";
import s from "./studio.module.css";

export function Panel({
  title,
  hint,
  keep,
  onKeep,
  onShuffle,
  children,
}: {
  title: string;
  hint?: string;
  keep?: boolean;
  onKeep?: () => void;
  onShuffle?: () => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section className={s.panel} aria-labelledby={id}>
      <header className={s.panelHead}>
        <h2 id={id}>{title}</h2>
        {hint && <p className={s.panelHint}>{hint}</p>}
        <span className={s.panelTools}>
          {onKeep && (
            <button
              type="button"
              className={s.tool}
              aria-pressed={keep}
              onClick={onKeep}
              title={keep ? `Surprise me leaves the ${title.toLowerCase()} alone` : undefined}
            >
              <Icon name="pin" size={16} />
              {keep ? "Kept" : "Keep"}
            </button>
          )}
          {onShuffle && (
            <button type="button" className={s.tool} onClick={onShuffle}>
              <Icon name="shuffle" size={16} />
              <span>
                Shuffle<span className="visually-hidden"> {title.toLowerCase()}</span>
              </span>
            </button>
          )}
        </span>
      </header>
      <div className={s.panelBody}>{children}</div>
    </section>
  );
}

export function Seg<T extends string | number>({
  label,
  options,
  value,
  onChange,
  hideLabel,
}: {
  label: string;
  options: { value: T; label: ReactNode; title?: string }[];
  value: T;
  onChange: (v: T) => void;
  hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className={s.field}>
      <legend className={hideLabel ? "visually-hidden" : s.legend}>{label}</legend>
      <div className={s.seg}>
        {options.map((o) => (
          <label key={String(o.value)} title={o.title}>
            <input
              type="radio"
              name={name}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  format,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  const id = useId();
  return (
    <div className={s.slider}>
      <label htmlFor={id} className={s.legend}>
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={format(value)}
      />
      <output htmlFor={id}>{format(value)}</output>
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className={s.toggle}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={s.switch} aria-hidden="true" />
      {label}
    </label>
  );
}

/* Pickers ---------------------------------------------------------------------- */

export function FontPicker({
  value,
  sample,
  onChange,
}: {
  value: FontId;
  sample: string;
  onChange: (id: FontId) => void;
}) {
  const name = useId();
  return (
    <fieldset className={s.field}>
      <legend className={s.legend}>Typeface</legend>
      <div className={s.fonts}>
        {FONT_IDS.map((id) => {
          const def = font(id);
          return (
            <label key={id} className={s.pick}>
              <input
                type="radio"
                name={name}
                checked={value === id}
                onChange={() => onChange(id)}
              />
              <span className={s.fontCard}>
                <span
                  className={s.fontSample}
                  style={{ fontFamily: def.css, fontWeight: def.weights[def.weights.length - 1] }}
                  aria-hidden="true"
                >
                  {sample}
                </span>
                <span className={s.fontName}>{def.label}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ShapeGlyph({ id, seed, size = 26 }: { id: ShapeId; seed: number; size?: number }) {
  const def = shapePath(id, seed);
  return (
    <svg viewBox="-6 -6 112 112" width={size} height={size} aria-hidden="true">
      {def ? (
        <path d={def.d} fill="currentColor" fillRule={def.evenodd ? "evenodd" : undefined} />
      ) : (
        <path d="M14 14 86 86" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function ShapePicker({
  value,
  seed,
  onChange,
}: {
  value: ShapeId;
  seed: number;
  onChange: (id: ShapeId) => void;
}) {
  const name = useId();
  return (
    <fieldset className={s.field}>
      <legend className={s.legend}>Shape</legend>
      <div className={s.shapes}>
        {SHAPE_IDS.map((id) => (
          <label key={id} className={s.pick} title={SHAPE_LABEL[id]}>
            <input
              type="radio"
              name={name}
              checked={value === id}
              onChange={() => onChange(id)}
              aria-label={SHAPE_LABEL[id]}
            />
            <span className={s.shapeCard}>
              <ShapeGlyph id={id} seed={seed} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function BgPicker({ spec, onChange }: { spec: MarkSpec; onChange: (id: BgId) => void }) {
  const name = useId();
  return (
    <fieldset className={s.field}>
      <legend className="visually-hidden">Background pattern</legend>
      <div className={s.bgs}>
        {BGS.map((id) => (
          <label key={id} className={s.pick}>
            <input
              type="radio"
              name={name}
              checked={spec.bg === id}
              onChange={() => onChange(id)}
            />
            <span className={s.bgCard}>
              <Mark
                spec={{ ...spec, bg: id, shape: "none", text: "none", ring: false }}
                size={44}
                className={s.bgThumb}
              />
              <span>{BG_LABEL[id]}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Swatch({ p }: { p: Colors }) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <rect width="40" height="40" fill={p.bg} />
      <path d="M0 40 40 0V40Z" fill={p.bg2} />
      <circle cx="20" cy="20" r="11" fill={p.shape} />
      <rect x="14" y="17.5" width="12" height="5" rx="2.5" fill={p.ink} />
    </svg>
  );
}

function same(a: Colors, b: Colors) {
  return a.bg === b.bg && a.bg2 === b.bg2 && a.shape === b.shape && a.ink === b.ink;
}

export function PalettePicker({
  colors,
  onPick,
}: {
  colors: Colors;
  onPick: (p: Palette) => void;
}) {
  return (
    <div className={s.field}>
      <p className={s.legend} id="palettes-label">
        Palettes
      </p>
      <ul className={s.palettes} aria-labelledby="palettes-label">
        {PALETTES.map((p) => (
          <li key={p.name}>
            <button
              type="button"
              className={s.palette}
              aria-pressed={same(colors, p)}
              onClick={() => onPick(p)}
              title={p.name}
            >
              <Swatch p={p} />
              <span className="visually-hidden">{p.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className={s.color}>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      <span className={s.colorText}>
        <span>{label}</span>
        <span className={s.hex}>{value.toUpperCase()}</span>
      </span>
    </label>
  );
}
