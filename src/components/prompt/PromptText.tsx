"use client";

import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import s from "./agent-prompt.module.css";

// The text of a prompt on the quick start page (AgentPrompt.tsx), folded to
// its first few lines, which fade out over a button that shows the rest. The
// whole text is in the page from the start: the fold only hides lines from
// sight, so a screen reader still reads all of it, and the copy button above
// copies all of it either way. Without scripts, and in print, the stylesheet
// leaves it open and hides the button. A prompt short enough to show in full
// doesn't fold.

// How many lines show while it's folded. The last two fade out.
const LINES = 8.5;

export function PromptText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [fits, setFits] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const folding = useRef(false);

  // Whether the whole text fits in the fold. Its height is the same folded
  // or open, so it can be measured either way, and again when the width
  // changes how it wraps.
  useEffect(() => {
    const el = words.current;
    if (!el) return;
    const measure = () => {
      const line = Number.parseFloat(getComputedStyle(el).lineHeight);
      setFits(el.scrollHeight <= LINES * line + 1);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // Folding a long prompt from the button at its foot takes the page up with
  // it, past where the prompt now ends. So once it has folded, bring it back
  // into view if it's gone above the top.
  useLayoutEffect(() => {
    if (open || !folding.current) return;
    folding.current = false;
    box.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [open]);

  const folded = !open && !fits;

  return (
    <div className={s.fold} ref={box}>
      <div
        id={id}
        ref={words}
        className={s.text}
        data-folded={folded ? "" : undefined}
        style={{ "--lines": LINES } as CSSProperties}
        data-pagefind-ignore
      >
        {text}
      </div>
      {fits ? null : (
        <button
          type="button"
          className={s.more}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            folding.current = open;
            setOpen(!open);
          }}
        >
          <Icon name="chevron" size={18} />
          {open ? "Show less" : "Show the whole prompt"}
        </button>
      )}
    </div>
  );
}
