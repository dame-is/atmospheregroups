"use client";

import { type ComponentProps, useEffect, useRef, useState } from "react";
import s from "./prose.module.css";

// A code block with a way to copy it. The button sits in the block's top
// right corner and says so for a moment once the text is on the clipboard.
export function Pre(props: ComponentProps<"pre">) {
  const pre = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pre.current?.textContent ?? "");
      setCopied(true);
    } catch {
      // The clipboard can be blocked. The text can still be selected by hand.
    }
  };

  return (
    <div className={s.code}>
      <pre {...props} ref={pre} />
      <button type="button" className={s.copy} onClick={copy} data-pagefind-ignore>
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
