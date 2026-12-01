import s from "./liftoff.module.css";

// The link from one part of the landing page to the next, an arrow in a square (.corner in
// liftoff.module.css puts most of them in the bottom corner). A plain link to the part's id, so
// it works without scripts; globals.css scrolls smoothly unless the reader asks for reduced
// motion. `to="top"` points up: #top is the top of the document in HTML.
export function Onward({ to, className }: { to: string; className?: string }) {
  const up = to === "top";
  return (
    <a
      className={className ? `${s.btn} ${className}` : s.btn}
      href={`#${to}`}
      aria-label={up ? "Back to the top of the page" : "Go to the next part of the page"}
    >
      <Arrow to={up ? "up" : "down"} />
    </a>
  );
}

const ARROWS = {
  right: "M3 8h10M8.8 3.8 13 8l-4.2 4.2",
  down: "M8 2.5v10M3.8 8.5 8 12.7l4.2-4.2",
  up: "M8 13.5v-10M3.8 7.5 8 3.3l4.2 4.2",
};

export function Arrow({ to }: { to: keyof typeof ARROWS }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d={ARROWS[to]} fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
