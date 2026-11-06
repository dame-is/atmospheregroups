"use client";

import { useState } from "react";
import a from "./artifacts.module.css";

const TABS = ["t1", "t2", "t3", "t4", "t5"];

// The fringe of tabs along the bottom of a flyer. One is already gone; the
// rest come off when you take one.
export function TearTabs({ text, label }: { text: string; label: string }) {
  const [taken, setTaken] = useState<Record<string, "falling" | "gone">>({
    t2: "gone",
  });

  return (
    <div className={a.tabs}>
      {TABS.map((id) =>
        taken[id] === "gone" ? (
          <span key={id} className={a.tabGone} />
        ) : (
          <button
            key={id}
            type="button"
            className={a.tab}
            data-falling={taken[id] === "falling" ? "" : undefined}
            disabled={taken[id] === "falling"}
            aria-label={`Take a tab: ${label}`}
            onClick={() => {
              setTaken((t) => ({ ...t, [id]: "falling" }));
              window.setTimeout(() => setTaken((t) => ({ ...t, [id]: "gone" })), 700);
            }}
          >
            <span aria-hidden="true">{text}</span>
          </button>
        ),
      )}
    </div>
  );
}
