"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Day or night. Day is the default; night is a choice the reader makes, kept
// in localStorage. The inline script in the root layout applies a saved
// choice before first paint; these switches only change it.
//
// Two forms: an icon button for the running head, and a pair of buttons for
// the phone menu, where the head has no room for it.

type Theme = "light" | "dark";
const KEY = "theme";
const LABEL: Record<Theme, string> = { light: "Day", dark: "Night" };

// What the browser's own bars are tinted, by day and by night: the paper.
// Chrome on Android and Safari before 26 read it from theme-color. Safari 26
// ignores the tag and takes the color from the page itself, which is why the
// fixed layers (the horizon, the landing page's grid, the menu sheet) are
// built so that Safari reads the head and the paper instead of them.
const BAR: Record<Theme, string> = { light: "#f1eee6", dark: "#0c1020" };

// The theme is read off <html>, so every switch on the page shows the same
// one, whichever of them was pressed.
function subscribe(change: () => void) {
  const watch = new MutationObserver(change);
  watch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
}

function current(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

// Null on the server and in the first paint, so the switch can hold its space
// without guessing.
function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, current, () => null);
}

function apply(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[theme]);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be blocked. The choice still holds for this page view.
  }
}

// The new theme opens out in a circle from the switch, where the browser can
// do it (view transitions) and the reader hasn't asked for less motion.
// Anywhere else the theme just changes.
function turn(from: Element, theme: Theme) {
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const change = () => apply(theme);
  const root = document.documentElement;
  const still = prefersReducedMotion();
  if (still || !("startViewTransition" in document)) {
    change();
    return;
  }
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("theme-turning");
  const transition = document.startViewTransition(change);
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        {
          duration: 650,
          easing: "cubic-bezier(0.6, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
  transition.finished.finally(() => root.classList.remove("theme-turning"));
}

function Icon({ theme, size = 18 }: { theme: Theme; size?: number }) {
  if (theme === "light") {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
        <circle cx="10" cy="10" r="3.6" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M10 1.8v2.2M10 16v2.2M1.8 10H4M16 10h2.2M4.2 4.2l1.6 1.6M14.2 14.2l1.6 1.6M4.2 15.8l1.6-1.6M14.2 5.8l1.6-1.6" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
      <path d="M15.8 12.6A6.6 6.6 0 0 1 7.4 4.2a6.6 6.6 0 1 0 8.4 8.4Z" fill="currentColor" />
    </svg>
  );
}

// The icon button in the running head. It shows the theme you're in. The
// heads that set it in a ruled square draw the icon a little smaller (`size`).
export function ThemeToggle({ size }: { size?: number }) {
  const theme = useTheme();

  // Hold the space on the server, so the header doesn't shift on load.
  if (theme === null) return <span className="theme-toggle" aria-hidden="true" />;

  const next: Theme = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      className="theme-toggle"
      title={`Theme: ${LABEL[theme]}`}
      aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}.`}
      onClick={(e) => turn(e.currentTarget, next)}
    >
      <Icon theme={theme} size={size} />
    </button>
  );
}

// Day and night side by side, for the phone menu. The one you're in is
// pressed in.
export function ThemeSwitch({ className }: { className?: string }) {
  const theme = useTheme();
  return (
    <fieldset className={className} aria-label="Theme">
      {(["light", "dark"] as const).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={theme === t}
          onClick={(e) => {
            if (theme !== t) turn(e.currentTarget, t);
          }}
        >
          <Icon theme={t} />
          {LABEL[t]}
        </button>
      ))}
    </fieldset>
  );
}

// Runs in <head> before the body paints, so a saved night never flashes.
export const themeScript = `try{if(localStorage.getItem("${KEY}")==="dark"){document.documentElement.setAttribute("data-theme","dark");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","${BAR.dark}")}}catch(e){}`;
