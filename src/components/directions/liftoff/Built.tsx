import { Picture } from "@/components/projects/Screen";
import { hostOf, PROJECTS } from "@/content/projects";
import s from "./built.module.css";
import { Onward } from "./Onward";

// Under the doors, before the ending: a few of the projects that use the
// standard, each one's picture standing on the horizon. They're the ones
// marked `landing` in src/content/projects.ts. The way to all of them is the
// last row of the ending's links (Ending, with `projects`). Under them, the
// way down to `next`, the ending (Onward.tsx).
//
// Its wording is a draft for Dame to rewrite.
export const SHOWN = PROJECTS.filter((p) => p.landing);

export function Built({ next }: { next: string }) {
  if (SHOWN.length === 0) return null;

  return (
    <section id="lo-built" className={s.built} aria-labelledby="lo-built-h">
      <h2 id="lo-built-h" className={s.title}>
        Already working with groups.
      </h2>
      <p className={s.lede}>
        A few of the projects using the standard so far. The team picks what's shown here.
      </p>
      <ul className={s.tiles}>
        {SHOWN.map((p, i) => (
          <li key={p.name}>
            <a href={p.url} className={s.tile}>
              <Picture project={p} ground={i % 2 ? "high" : "low"} className={s.picture} />
              <span className={s.caption}>
                <span className={s.text}>
                  <span className={s.name}>{p.name}</span>
                  <span className={s.meta}>
                    {p.kind} · {hostOf(p)}
                  </span>
                </span>
                <span className={s.arrow} aria-hidden="true">
                  →
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Onward to={next} className={s.onward} />
    </section>
  );
}
