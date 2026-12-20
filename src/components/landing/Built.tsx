import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Empty, Picture } from "@/components/projects/Screen";
import { newTab } from "@/components/site/NewTab";
import { hostOf, LANDING_POOL, landingPlaces, type Project, pickLanding } from "@/content/projects";
import s from "./built.module.css";
import { BUILT } from "./copy";

// Built: three projects from src/content/projects.ts, picked at random on each visit, then empty
// tiles that ask the next project in (OPENINGS there) if there are fewer. No Onward link of its
// own, because the site's foot comes right under it.
export const HAS_PROJECTS = LANDING_POOL.length > 0;

// The static HTML can't pick, so it has the directory's first three, and the browser swaps in
// its pick once the page is running. The pick is made once per load, so it holds while someone
// moves around the site and changes when they come back.
const FIRST = landingPlaces().shown;
let picked: Project[] | undefined;
const pickOnce = () => {
  picked ??= pickLanding();
  return picked;
};
const fixed = () => () => {};

export function Built() {
  const shown = useSyncExternalStore(fixed, pickOnce, () => FIRST);
  if (!HAS_PROJECTS) return null;
  const { open } = landingPlaces(shown);

  return (
    <section id="lo-built" className={s.built} aria-labelledby="lo-built-h">
      <h2 id="lo-built-h" className={s.title}>
        {BUILT.title}
      </h2>
      <ul className={s.tiles}>
        {shown.map((p, i) => (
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
        {open.map((o, j) => {
          const i = shown.length + j;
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
