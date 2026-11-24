"use client";

import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { chooseMotion } from "@/lib/motion";

// Moving or still: whether the site plays its motion (the landing page's
// story, the clouds in the foot, the horizon between pages) or holds it
// still. It starts at the browser's setting for less motion, and the reader
// can change it here either way (src/lib/motion.ts).
//
// Two forms, as for day and night (ThemeToggle.tsx): an icon button for the
// running head, and a pair of buttons for the phone menu. The words are a
// draft for Dame.

type Motion = "full" | "reduce";
const LABEL: Record<Motion, string> = { full: "Moving", reduce: "Still" };

function useMotion(): Motion | null {
  const reduced = useReducedMotion();
  if (reduced === null) return null;
  return reduced ? "reduce" : "full";
}

// Moving: a ball up off the ground, with the dots of the way it came. Still:
// the ball at rest on the ground.
function Icon({ motion }: { motion: Motion }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      {motion === "full" ? (
        <g fill="currentColor">
          <circle cx="13.4" cy="6.2" r="3.6" />
          <circle cx="3.6" cy="13.4" r="1.05" />
          <circle cx="5.4" cy="10.4" r="1.15" />
          <circle cx="7.9" cy="8" r="1.25" />
        </g>
      ) : (
        <circle cx="10" cy="11.8" r="3.6" fill="currentColor" />
      )}
      <path d="M2.8 17.2h14.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// The icon button in the running head. It shows the motion you're in.
export function MotionToggle() {
  const motion = useMotion();

  // Hold the space on the server, so the header doesn't shift on load.
  if (motion === null) return <span className="motion-toggle" aria-hidden="true" />;

  const next: Motion = motion === "full" ? "reduce" : "full";
  return (
    <button
      type="button"
      className="motion-toggle"
      title={`Motion: ${LABEL[motion]}`}
      aria-label={`Motion: ${LABEL[motion]}. Switch to ${LABEL[next]}.`}
      onClick={() => chooseMotion(next === "reduce")}
    >
      <Icon motion={motion} />
    </button>
  );
}

// Moving and still side by side, for the phone menu. The one you're in is
// pressed in.
export function MotionSwitch({ className }: { className?: string }) {
  const motion = useMotion();
  return (
    <fieldset className={className} aria-label="Motion">
      {(["full", "reduce"] as const).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={motion === m}
          onClick={() => {
            if (motion !== m) chooseMotion(m === "reduce");
          }}
        >
          <Icon motion={m} />
          {LABEL[m]}
        </button>
      ))}
    </fieldset>
  );
}
