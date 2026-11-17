"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./copy-prompt.module.css";

// A button that copies a prompt for someone's AI (src/content/prompts.ts),
// in one tap. What it says is up to where it sits: `children` before, and
// `copied` for a few seconds after. Where the words leave the copying to the
// icon, `label` names the button for screen readers until it has copied. The
// button carries data-state ("copied" or "failed") while it shows the result,
// for the place's own styles. A screen reader hears the result either way.
//
// The text comes in as a prop, built at build time by a server component,
// because the prompts' links are made from the site's address.

type State = "idle" | "copied" | "failed";

const SAYS: Record<State, string> = {
  idle: "",
  copied: "Prompt copied. Paste it into your AI app.",
  failed: "Your browser didn't let the prompt be copied.",
};

// How long the result shows before the button goes back to how it was.
const HOLD_MS = 4000;

export function CopyPrompt({
  text,
  className,
  children,
  copied,
  failed = "Couldn't copy it",
  label,
}: {
  text: string;
  className?: string;
  children: ReactNode;
  copied: ReactNode;
  failed?: ReactNode;
  label?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    copy(text, button).then((ok) => {
      setState(ok ? "copied" : "failed");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), HOLD_MS);
    });
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={onClick}
        aria-label={state === "idle" ? label : undefined}
        data-state={state === "idle" ? undefined : state}
      >
        {state === "copied" ? copied : state === "failed" ? failed : children}
      </button>
      <span role="status" className={s.status}>
        {SAYS[state]}
      </span>
    </>
  );
}

// The clipboard API where there is one. Where there isn't, or it says no,
// the old way: select the text in a hidden box and copy that, then give the
// focus back to the button.
async function copy(text: string, from: HTMLElement): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Falls through to the old way.
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;";
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  from.focus({ preventScroll: true });
  return ok;
}
