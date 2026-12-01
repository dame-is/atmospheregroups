"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./copy-prompt.module.css";

// A button that copies some text in one tap: on Start building
// (src/app/(site)/build/page.tsx), the prompt for someone's AI app
// (src/content/build.ts) and the page's address. What it says is up to where
// it sits: `children` before, and `copied` for a few seconds after. Where the
// words leave the copying to the icon, `label` names the button for screen
// readers until it has copied. The button carries data-state ("copied" or
// "failed") while it shows the result, for the place's own styles. A screen
// reader hears the result either way, in `says`, which tells it what was
// copied.
//
// With `keepSize`, the button stays the size its first words give it: the
// result is laid out in the same box, wrapping to fit, so the button and the
// ones beside it don't move when it copies. That's for a button sized by its
// words. One that lays its parts out itself, like a row in a grid, goes
// without, since the box around the words would come between them.
//
// The text comes in as a prop, built at build time by a server component,
// because the prompt's links are made from the site's address.

type State = "idle" | "copied" | "failed";

/** What a screen reader hears once the button has copied, or couldn't. */
export interface Says {
  copied: string;
  failed: string;
}

const PROMPT_SAYS: Says = {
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
  says = PROMPT_SAYS,
  keepSize = false,
}: {
  text: string;
  className?: string;
  children: ReactNode;
  copied: ReactNode;
  failed?: ReactNode;
  label?: string;
  says?: Says;
  keepSize?: boolean;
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
        {keepSize ? (
          // All three are there all the time, one on top of the other, and
          // only the one for now is seen. The first sets the size.
          <span className={s.faces}>
            {(
              [
                ["idle", children],
                ["copied", copied],
                ["failed", failed],
              ] as const
            ).map(([name, face]) => (
              <span
                key={name}
                className={s.face}
                data-face={name}
                data-shown={name === state ? "" : undefined}
              >
                {face}
              </span>
            ))}
          </span>
        ) : state === "copied" ? (
          copied
        ) : state === "failed" ? (
          failed
        ) : (
          children
        )}
      </button>
      <span role="status" className={s.status}>
        {state === "idle" ? "" : says[state]}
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
