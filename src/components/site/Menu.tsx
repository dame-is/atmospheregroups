"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useRef } from "react";

// The phone menu, for both running heads (Head.tsx here, and Breakout's and
// Liftoff's in src/components/directions/breakout/Frame.tsx), and the docs'
// contents where they fold into a bar (DocsNav.tsx). It's a <details>, so it
// opens and closes without any of this, and the stylesheet of whatever uses
// it plays the sheet in when it opens. A <details> shuts at once,
// though, so this holds it open while the sheet plays out: closing marks it
// with data-closing, waits for the animations that starts, then shuts it.
// With reduced motion nothing plays, and it shuts at once. It also shuts
// after a link in it takes you to another page.
export function Menu({ className, children }: { className: string; children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);

  const close = useCallback(() => {
    const menu = ref.current;
    if (!menu?.open || "closing" in menu.dataset) return;
    menu.dataset.closing = "";
    const shut = () => {
      if (!("closing" in menu.dataset)) return;
      delete menu.dataset.closing;
      menu.open = false;
    };
    const playing = menu.getAnimations?.({ subtree: true }) ?? [];
    if (playing.length === 0) shut();
    else Promise.allSettled(playing.map((a) => a.finished)).then(shut);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change
  useEffect(() => {
    close();
  }, [pathname, close]);

  // The button closes it the same way. Enter and Space on a <summary> come
  // through as clicks too. A tap while it's closing keeps it open.
  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const onClick = (event: MouseEvent) => {
      const summary = (event.target as Element).closest("summary");
      if (!menu.open || summary?.parentElement !== menu) return;
      event.preventDefault();
      if ("closing" in menu.dataset) delete menu.dataset.closing;
      else close();
    };
    menu.addEventListener("click", onClick);
    return () => menu.removeEventListener("click", onClick);
  }, [close]);

  return (
    <details className={className} ref={ref}>
      {children}
    </details>
  );
}
