import Link from "next/link";
import { Empty, Picture } from "@/components/projects/Screen";
import { newTab } from "@/components/site/NewTab";
import { hostOf, landingPlaces } from "@/content/projects";
import { site } from "@/lib/site";
import s from "./built.module.css";

// Under Get started, before the foot: a few of the projects that use the
// standard, each one's picture standing on the horizon. They're the ones
// marked `landing` in src/content/projects.ts, then the openings there, empty
// windows that ask the next project in, so the row stays three across. The
// way to all of them is in the site's foot, under them (Foot.tsx). It has no
// way down of its own: the foot is right under it.
//
// The lede is Dame's (2026-11-25); the heading is still a draft for Dame.
const places = landingPlaces();
export const SHOWN = places.shown;
const OPEN = places.open;

export function Built() {
  if (SHOWN.length === 0) return null;

  return (
    <section id="lo-built" className={s.built} aria-labelledby="lo-built-h">
      <h2 id="lo-built-h" className={s.title}>
        Already working with {site.name}.
      </h2>
      <p className={s.lede}>
        Curated apps and experiences that are using the standard. Integrate {site.name} into your
        project for a chance to be included in the spotlight.
      </p>
      <ul className={s.tiles}>
        {SHOWN.map((p, i) => (
          <li key={p.name}>
            <a href={p.url} className={s.tile} {...newTab(p.url)}>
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
                <a href={o.href} className={s.tile} {...newTab(o.href)}>
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
