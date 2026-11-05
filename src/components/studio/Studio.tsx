"use client";

// The mark studio: a workbench for making a group's picture. The square in
// the middle is the source; the strip under it shows how apps crop it and how
// it holds up small. Ideas are near neighbors of the current mark. Everything
// stays in the browser: the mark lives in the URL's hash, and downloads are
// made on the page. Draft copy for Dame to rewrite.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { download, markPng, markSvg } from "@/components/mark/export";
import { markFontVars } from "@/components/mark/fonts";
import { Mark } from "@/components/mark/Mark";
import {
  applyPalette,
  freshSeed,
  roll,
  SECTIONS,
  type Section,
  variations,
} from "@/components/mark/random";
import { decodeMark, encodeMark, slugify } from "@/components/mark/share";
import {
  CASES,
  COLOR_ROLES,
  type Colors,
  CUSTOM_MAX,
  DEFAULT_MARK,
  EFFECTS,
  font,
  initials,
  type MarkSpec,
  markLines,
  mix,
  NAME_MAX,
  PLACE_LABEL,
  PLACES,
  PRESETS,
  type TextCase,
  type TextMode,
  WEIGHT_LABEL,
} from "@/components/mark/spec";
import {
  BgPicker,
  ColorInput,
  FontPicker,
  PalettePicker,
  Panel,
  Seg,
  ShapePicker,
  Slider,
  Toggle,
} from "./parts";
import s from "./studio.module.css";

const TEXT_LABEL: Record<TextMode, string> = {
  initials: "Initials",
  name: "Name",
  custom: "Your own",
  none: "Nothing",
};

const CASE_LABEL: Record<TextCase, string> = {
  upper: "ABC",
  asis: "Abc",
  lower: "abc",
};

const CASE_TITLE: Record<TextCase, string> = {
  upper: "Capitals",
  asis: "As typed",
  lower: "Lowercase",
};

const pct = (v: number) => `${Math.round(v * 100)}%`;

interface History {
  list: MarkSpec[];
  at: number;
}

export function Studio() {
  const [hist, setHist] = useState<History>({ list: [DEFAULT_MARK], at: 0 });
  const spec = hist.list[hist.at];
  const last = useRef<{ key: string; t: number } | null>(null);
  const [keep, setKeep] = useState<Section[]>([]);
  const [base, setBase] = useState<MarkSpec>(DEFAULT_MARK);
  const [batch, setBatch] = useState<number | null>(null);
  const [crop, setCrop] = useState(false);
  const [busy, setBusy] = useState<"png" | "svg" | null>(null);
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  // Every change is a step you can undo. Dragging a slider or typing is one
  // step, not one per tick.
  const commit = useCallback((next: MarkSpec, key?: string) => {
    const now = Date.now();
    const prev = last.current;
    const merge = Boolean(key) && prev !== null && prev.key === key && now - prev.t < 900;
    last.current = key ? { key, t: now } : null;
    setTouched(true);
    setHist((h) => {
      const list = [...h.list.slice(0, h.at + (merge ? 0 : 1)), next].slice(-80);
      return { list, at: list.length - 1 };
    });
  }, []);

  const set = (patch: Partial<MarkSpec>, key?: string) => commit({ ...spec, ...patch }, key);
  const setColor = (patch: Partial<Colors>, key: string) =>
    commit({ ...spec, colors: { ...spec.colors, ...patch } }, key);

  const undo = useCallback(() => {
    last.current = null;
    setHist((h) => ({ ...h, at: Math.max(0, h.at - 1) }));
  }, []);
  const redo = useCallback(() => {
    last.current = null;
    setHist((h) => ({ ...h, at: Math.min(h.list.length - 1, h.at + 1) }));
  }, []);

  // Start fresh ideas from wherever the mark is now.
  const refresh = useCallback((from: MarkSpec) => {
    setBase(from);
    setBatch(freshSeed());
  }, []);

  const adopt = useCallback(
    (next: MarkSpec) => {
      commit(next);
      refresh(next);
    },
    [commit, refresh],
  );

  const open = SECTIONS.filter((x) => !keep.includes(x));
  const surprise = useCallback(() => {
    const sections = SECTIONS.filter((x) => !keep.includes(x));
    if (!sections.length) {
      setNote("Everything is kept. Unpin a section to shuffle it.");
      return;
    }
    adopt(roll(spec, freshSeed(), sections));
  }, [keep, spec, adopt]);

  const shuffle = (section: Section) => adopt(roll(spec, freshSeed(), [section]));

  const toggleKeep = (section: Section) =>
    setKeep((k) => (k.includes(section) ? k.filter((x) => x !== section) : [...k, section]));

  // Open a shared link, then come up with the first ideas. Both need the
  // browser, so they wait for it.
  useEffect(() => {
    const packed = window.location.hash.match(/[#&]m=([\w-]+)/)?.[1];
    const shared = packed ? decodeMark(packed) : null;
    if (shared) {
      setHist({ list: [shared], at: 0 });
      setBase(shared);
      setTouched(true);
    }
    setBatch(freshSeed());
  }, []);

  // Keep the link in the address bar up to date.
  useEffect(() => {
    if (!touched) return;
    const t = window.setTimeout(() => {
      window.history.replaceState(window.history.state, "", `#m=${encodeMark(spec)}`);
    }, 200);
    return () => window.clearTimeout(t);
  }, [spec, touched]);

  // Undo and redo, and R for another surprise, unless you're typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("input:not([type=radio]):not([type=checkbox]), textarea, select")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (!mod && !e.altKey && e.key.toLowerCase() === "r") {
        surprise();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, surprise]);

  const ideas = useMemo(
    () => (batch === null ? null : variations(base, batch, keep)),
    [base, batch, keep],
  );
  // Ideas always carry the group's current name and words.
  const withName = (v: MarkSpec): MarkSpec => ({ ...v, name: spec.name, custom: spec.custom });

  const filename = `${slugify(spec.name)}-mark`;
  const savePng = async () => {
    if (!svgRef.current) return;
    setBusy("png");
    try {
      download(await markPng(svgRef.current, 1024), `${filename}.png`);
      setNote(`Saved ${filename}.png`);
    } catch {
      setNote("This browser couldn't make the PNG. The SVG should still work.");
    } finally {
      setBusy(null);
    }
  };
  const saveSvg = async () => {
    if (!svgRef.current) return;
    setBusy("svg");
    try {
      const text = await markSvg(svgRef.current, 1024);
      download(new Blob([text], { type: "image/svg+xml" }), `${filename}.svg`);
      setNote(`Saved ${filename}.svg`);
    } catch {
      setNote("Couldn't save the SVG.");
    } finally {
      setBusy(null);
    }
  };
  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#m=${encodeMark(spec)}`;
    window.history.replaceState(window.history.state, "", url);
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied. Whoever opens it gets this mark to work on.");
    } catch {
      setNote("Couldn't copy. The link in the address bar has the mark in it.");
    }
  };

  const def = font(spec.font);
  const lines = markLines(spec);
  const sampleBase = lines[0] && Array.from(lines[0]).length <= 4 ? lines[0] : initials(spec.name);
  const sample = Array.from(sampleBase).slice(0, 4).join("") || "Aa";
  const label = `${spec.name || "Your group"}'s mark`;

  return (
    <div className={`${s.studio} ${markFontVars}`}>
      <div className={s.stage}>
        <div className={s.mat}>
          <span className={s.corners} aria-hidden="true" />
          <div className={s.canvas}>
            <Mark spec={spec} label={label} svgRef={svgRef} className={s.big} />
            {crop && (
              <svg className={s.guide} viewBox="0 0 100 100" aria-hidden="true">
                <path d="M0 0H100V100H0ZM50 0A50 50 0 1 0 50.01 0Z" fillRule="evenodd" />
                <circle cx="50" cy="50" r="49.6" />
              </svg>
            )}
          </div>
        </div>

        <div className={s.toolbar}>
          <button type="button" className={s.surprise} onClick={surprise}>
            <span className={s.dice}>
              <Icon name="dice" size={20} />
            </span>
            Surprise me
          </button>
          <span className={s.history}>
            <button
              type="button"
              className={s.iconButton}
              onClick={undo}
              disabled={hist.at === 0}
              aria-label="Undo"
              title="Undo"
            >
              <Icon name="undo" size={18} />
            </button>
            <button
              type="button"
              className={s.iconButton}
              onClick={redo}
              disabled={hist.at >= hist.list.length - 1}
              aria-label="Redo"
              title="Redo"
            >
              <Icon name="redo" size={18} />
            </button>
          </span>
          <button
            type="button"
            className={s.iconButton}
            aria-pressed={crop}
            onClick={() => setCrop((v) => !v)}
            title="Show what a round crop cuts off"
          >
            <Icon name="crop" size={18} />
            <span className="visually-hidden">Show the round crop</span>
          </button>
        </div>
        <div className={s.save}>
          <button type="button" className={s.primary} onClick={savePng} disabled={busy !== null}>
            <Icon name="download" size={18} />
            {busy === "png" ? "Making PNG…" : "PNG"}
          </button>
          <button type="button" className={s.secondary} onClick={saveSvg} disabled={busy !== null}>
            <Icon name="download" size={18} />
            {busy === "svg" ? "Making SVG…" : "SVG"}
          </button>
          <button type="button" className={s.secondary} onClick={copyLink}>
            <Icon name="link" size={18} />
            Copy link
          </button>
        </div>
        <p className={s.saveNote}>1024 by 1024 pixels, square. Apps crop it to fit.</p>
        <p className={s.status} role="status">
          {note}
        </p>
        <p className={s.keys}>
          {open.length < SECTIONS.length
            ? `Surprise me changes the ${open.join(", ") || "nothing"} and keeps the rest.`
            : "Press R for another. Pin a section to keep it."}
        </p>

        <section className={s.inApps} aria-labelledby="in-apps">
          <h2 id="in-apps" className={s.smallHead}>
            How apps show it
          </h2>
          <ul className={s.crops}>
            <li>
              <Mark spec={spec} size={64} className={s.round} />
              <span>Chat</span>
            </li>
            <li>
              <Mark spec={spec} size={64} className={s.tile} />
              <span>App list</span>
            </li>
            <li>
              <Mark spec={spec} size={64} />
              <span>Gallery</span>
            </li>
            <li className={s.tiny}>
              <span className={s.sizes}>
                <Mark spec={spec} size={36} className={s.round} />
                <Mark spec={spec} size={24} className={s.round} />
                <Mark spec={spec} size={16} className={s.small} />
              </span>
              <span>Small</span>
            </li>
          </ul>
          <div className={s.profile}>
            <Mark spec={spec} size={44} className={s.round} />
            <span>
              <strong>{spec.name || "Your group"}</strong>
              <span>The group's own account</span>
            </span>
          </div>
        </section>
      </div>

      <div className={s.bench}>
        <Panel
          title="Ideas"
          hint="Each one changes a part or two. Pick one and keep going."
          onShuffle={() => refresh(spec)}
        >
          <ul className={s.ideas}>
            {(ideas ?? Array.from({ length: 8 }, () => null)).map((v, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed grid of slots, new each batch
              <li key={`${batch}-${i}`}>
                {v ? (
                  <button
                    type="button"
                    className={s.idea}
                    onClick={() => adopt(withName(v))}
                    aria-label={`Use idea ${i + 1}`}
                  >
                    <Mark spec={withName(v)} />
                  </button>
                ) : (
                  <span className={s.ideaEmpty} />
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Name">
          <label className={s.field}>
            <span className={s.legend}>Group name</span>
            <input
              className={s.input}
              value={spec.name}
              maxLength={NAME_MAX}
              onChange={(e) => set({ name: e.target.value }, "name")}
              placeholder="Your group's name"
              autoComplete="off"
            />
          </label>
          <div className={s.field}>
            <p className={s.legend}>Or start from an example group</p>
            <ul className={s.presets}>
              {PRESETS.map((p) => (
                <li key={p.name}>
                  <button type="button" className={s.preset} onClick={() => adopt(p)}>
                    <Mark spec={p} size={32} className={s.tile} />
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel
          title="Text"
          keep={keep.includes("type")}
          onKeep={() => toggleKeep("type")}
          onShuffle={() => shuffle("type")}
        >
          <Seg
            label="What it says"
            options={(["initials", "name", "custom", "none"] as TextMode[]).map((m) => ({
              value: m,
              label: TEXT_LABEL[m],
            }))}
            value={spec.text}
            onChange={(text) =>
              set({
                text,
                custom:
                  text === "custom" && !spec.custom.trim()
                    ? lines.join("\n") || initials(spec.name)
                    : spec.custom,
              })
            }
          />
          {spec.text === "custom" && (
            <label className={s.field}>
              <span className={s.legend}>Your words, up to three short lines</span>
              <textarea
                className={s.input}
                rows={2}
                value={spec.custom}
                maxLength={CUSTOM_MAX}
                onChange={(e) =>
                  set({ custom: e.target.value.split("\n").slice(0, 3).join("\n") }, "custom")
                }
              />
            </label>
          )}
          {spec.text !== "none" && (
            <>
              <FontPicker
                value={spec.font}
                sample={sample}
                onChange={(id) => {
                  const w = font(id).weights;
                  set({
                    font: id,
                    weight: w.includes(spec.weight) ? spec.weight : w[w.length - 1],
                    italic: spec.italic && Boolean(font(id).italic),
                  });
                }}
              />
              <div className={s.row}>
                {def.weights.length > 1 && (
                  <Seg
                    label="Weight"
                    options={def.weights.map((w) => ({ value: w, label: WEIGHT_LABEL[w] }))}
                    value={spec.weight}
                    onChange={(weight) => set({ weight })}
                  />
                )}
                <Seg
                  label="Case"
                  options={CASES.map((c) => ({
                    value: c,
                    label: CASE_LABEL[c],
                    title: CASE_TITLE[c],
                  }))}
                  value={spec.textCase}
                  onChange={(textCase) => set({ textCase })}
                />
                <Seg
                  label="Effect"
                  options={EFFECTS.map((e) => ({
                    value: e,
                    label: e[0].toUpperCase() + e.slice(1),
                  }))}
                  value={spec.effect}
                  onChange={(effect) => set({ effect })}
                />
              </div>
              <Slider
                label="Size"
                min={0.5}
                max={1.3}
                step={0.01}
                value={spec.textSize}
                onChange={(textSize) => set({ textSize }, "textSize")}
                format={pct}
              />
              <div className={s.row}>
                {def.italic && (
                  <Toggle
                    label="Italic"
                    checked={spec.italic}
                    onChange={(italic) => set({ italic })}
                  />
                )}
                <Toggle
                  label="Name around the edge"
                  checked={spec.ring}
                  onChange={(ring) => set({ ring })}
                />
              </div>
            </>
          )}
          {spec.text === "none" && (
            <Toggle
              label="Name around the edge"
              checked={spec.ring}
              onChange={(ring) => set({ ring })}
            />
          )}
        </Panel>

        <Panel
          title="Colors"
          keep={keep.includes("colors")}
          onKeep={() => toggleKeep("colors")}
          onShuffle={() => shuffle("colors")}
        >
          <PalettePicker colors={spec.colors} onPick={(p) => commit(applyPalette(spec, p))} />
          <div className={s.colors}>
            {COLOR_ROLES.map((role) => (
              <ColorInput
                key={role.key}
                label={role.label}
                value={spec.colors[role.key]}
                onChange={(v) => setColor({ [role.key]: v }, `color-${role.key}`)}
              />
            ))}
          </div>
          <button
            type="button"
            className={s.secondary}
            onClick={() =>
              commit({
                ...spec,
                colors: {
                  ...spec.colors,
                  bg: spec.colors.shape,
                  shape: spec.colors.bg,
                  bg2: mix(spec.colors.shape, spec.colors.ink, 0.12),
                },
              })
            }
          >
            Swap background and shape
          </button>
        </Panel>

        <Panel
          title="Shape"
          keep={keep.includes("shape")}
          onKeep={() => toggleKeep("shape")}
          onShuffle={() => shuffle("shape")}
        >
          <ShapePicker value={spec.shape} seed={spec.seed} onChange={(shape) => set({ shape })} />
          {spec.shape === "blob" && (
            <button
              type="button"
              className={s.secondary}
              onClick={() => set({ seed: freshSeed() })}
            >
              <Icon name="shuffle" size={16} />
              Another blob
            </button>
          )}
          {spec.shape !== "none" && (
            <>
              <Seg
                label="Where it sits"
                options={PLACES.map((p) => ({ value: p, label: PLACE_LABEL[p] }))}
                value={spec.place}
                onChange={(place) => set({ place })}
              />
              <Slider
                label="Size"
                min={0.4}
                max={1.6}
                step={0.01}
                value={spec.shapeSize}
                onChange={(shapeSize) => set({ shapeSize }, "shapeSize")}
                format={pct}
              />
              <Slider
                label="Turn"
                min={0}
                max={359}
                step={1}
                value={spec.rotate}
                onChange={(rotate) => set({ rotate }, "rotate")}
                format={(v) => `${v}°`}
              />
            </>
          )}
        </Panel>

        <Panel
          title="Background"
          keep={keep.includes("background")}
          onKeep={() => toggleKeep("background")}
          onShuffle={() => shuffle("background")}
        >
          <BgPicker spec={spec} onChange={(bg) => set({ bg })} />
          {spec.bg === "confetti" && (
            <button
              type="button"
              className={s.secondary}
              onClick={() => set({ seed: freshSeed() })}
            >
              <Icon name="shuffle" size={16} />
              Throw it again
            </button>
          )}
        </Panel>

        <p className={s.after}>
          Want to see a mark travel? The <Link href="/directions/live/">Live group</Link> sketch
          follows one group's mark through five apps.
        </p>
      </div>
    </div>
  );
}
