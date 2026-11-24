import Link from "next/link";
import { Empty, Picture } from "@/components/projects/Screen";
import { hostOf, landingPlaces } from "@/content/projects";
import { site } from "@/lib/site";
import s from "./built.module.css";
import { Onward } from "./Onward";

// Under Get started, before the ending: a few of the projects that use the
// standard, each one's picture standing on the horizon. They're the ones
// marked `landing` in src/content/projects.ts, then the openings there, empty
// windows that ask the next project in, so the row stays three across. The
// way to all of them is the
// last row of the ending's links (Ending, with `projects`). Under them, the
// way down to `next`, the ending (Onward.tsx).
//
// Its wording is a draft for Dame to rewrite.
const places = landingPlaces();
export const SHOWN = places.shown;
const OPEN = places.open;

export function Built({ next }: { next: string }) {
  if (SHOWN.length === 0) return null;

  return (
    <section id="lo-built" className={s.built} aria-labelledby="lo-built-h">
      <h2 id="lo-built-h" className={s.title}>
        Already working with {site.name}.
      </h2>
      <p className={s.lede}>
        The first projects using the standard, and room for the next ones. The team picks what's
        shown here.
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
        {OPEN.map((o, j) => {
          const i = SHOWN.length + j;
          const inner = (
            <>
              <Empty ground={i % 2 ? "high" : "low"} className={s.picture} />
              <span className={s.caption}>
                <span className={s.text}>
                  <span className={s.name}>{o.name}</span>
                  <span className={s.meta}>{o.meta}</span>
                </span>
                <span className={s.arrow} aria-hidden="true">
                  →
                </span>
              </span>
            </>
          );
          return (
            <li key={o.name}>
              {o.href.startsWith("/") ? (
                <Link href={o.href} className={s.tile}>
                  {inner}
                </Link>
              ) : (
                <a href={o.href} className={s.tile}>
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <Onward to={next} className={s.onward} />
    </section>
  );
}
