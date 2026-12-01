"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./copy-prompt.module.css";

// A button that copies a prompt for an AI app, such as Start building's page as Markdown.
// It shows `children`, then `copied` or `failed` for HOLD_MS; `label` names an icon-only
// button for screen readers. data-state ("copied" or "failed") is set while a result shows.
//
// `keepSize` stacks all three faces in one box, so the button keeps its first size and the
// buttons beside it don't move. Leave it off for a button that lays out its own parts.
//
// `text` comes from a server component at build time, since its links use the site's address.

type State = "idle" | "copied" | "failed";

const SAYS: Record<State, string> = {
  idle: "",
  copied: "Page copied as Markdown. Paste it into your AI app.",
  failed: "Your browser didn't let the page be copied.",
};

// How long a result shows before the button resets.
const HOLD_MS = 4000;

export function CopyPrompt({
  text,
  className,
  children,
  copied,
  failed = "Couldn't copy it",
  label,
  keepSize = false,
}: {
  text: string;
  className?: string;
  children: ReactNode;
  copied: ReactNode;
  failed?: ReactNode;
  label?: string;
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
          // All three faces stay in the box and only the current one is visible. The first
          // sets the size.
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
        {SAYS[state]}
      </span>
    </>
  );
}

// The Clipboard API, or where it's missing or refused, execCommand("copy") from a hidden
// textarea, then focus goes back to the button.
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
