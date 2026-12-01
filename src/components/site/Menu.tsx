"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useRef } from "react";

// The phone menu for both running heads (Head, landing/Frame.tsx) and the folded contents list
// (ContentsNav.tsx): a <details>, so it opens and shuts without scripts, animated by the caller's
// stylesheet. A <details> shuts at once, so closing sets data-closing, waits for the animations
// that starts, then shuts; with reduced motion nothing plays and it shuts at once. It also closes
// on a route change.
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

  // The summary closes it the same way; Enter and Space on a <summary> arrive as clicks too. A tap
  // while it's closing keeps it open. A link closes it too, since one to the current page doesn't
  // change the route.
  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const summary = () => menu.querySelector<HTMLElement>(":scope > summary");
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!menu.open) return;
      if (target.closest("a[href]")) {
        close();
        return;
      }
      if (target.closest("summary")?.parentElement !== menu) return;
      event.preventDefault();
      if ("closing" in menu.dataset) delete menu.dataset.closing;
      else close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.open) return;
      close();
      summary()?.focus();
    };
    // Focus moving past the last item would otherwise land on the page hidden behind the sheet.
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (menu.open && next && !menu.contains(next)) close();
    };
    menu.addEventListener("click", onClick);
    menu.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKey);
    return () => {
      menu.removeEventListener("click", onClick);
      menu.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);

  return (
    <details className={className} ref={ref}>
      {children}
    </details>
  );
}
