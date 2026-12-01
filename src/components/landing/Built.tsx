import Link from "next/link";
import { Empty, Picture } from "@/components/projects/Screen";
import { newTab } from "@/components/site/NewTab";
import { hostOf, landingPlaces } from "@/content/projects";
import s from "./built.module.css";
import { BUILT } from "./copy";

// Built: the projects marked `landing` in src/content/projects.ts, then empty tiles that ask
// the next project in (OPENINGS there), so the row stays three across. It has no Onward link of
// its own because the site's foot comes right under it.
const places = landingPlaces();
export const SHOWN = places.shown;
const OPEN = places.open;

export function Built() {
  if (SHOWN.length === 0) return null;

  return (
    <section id="lo-built" className={s.built} aria-labelledby="lo-built-h">
      <h2 id="lo-built-h" className={s.title}>
        {BUILT.title}
      </h2>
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
