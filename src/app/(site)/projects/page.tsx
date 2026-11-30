import type { Metadata } from "next";
import Link from "next/link";
import { Breath } from "@/components/motion/Breath";
import { newTab } from "@/components/site/NewTab";
import { OPENINGS, PROJECTS } from "@/content/projects";
import { EXTERNAL } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./projects.module.css";

export const metadata: Metadata = {
  title: "Projects",
  description: "Apps, group hosts and experiments that use Atmosphere Groups.",
};

// The curated directory, from src/content/projects.ts. One ruled row a
// project, its name widening as you point at it, like the ways in on the
// landing page. After the projects come the openings, the same two the
// landing page has: rows still to be filled, each asking the next project in.
// There they're windows outlined in dashes; here the rule under each is
// dashed and its name is in the softer ink.
//
// The lede is Dame's (2026-11-30).
export default function ProjectsPage() {
  const hasDrafts = PROJECTS.some((p) => p.draft);
  return (
    <div className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <Breath>{`Already using ${site.name}`}</Breath>
        </h1>
        <p className={s.lede}>
          A selection of high quality apps, experiences, and projects that support the
          specification. Build something for {site.name} for a chance to appear here.
        </p>
      </header>

      <ul className={s.list}>
        {PROJECTS.map((p) => (
          <li key={p.name}>
            <a href={p.url} className={s.row} {...newTab(p.url)}>
              <span className={s.name}>{p.name}</span>
              <span className={s.kind}>{p.kind}</span>
              <span className={s.summary}>{p.summary}</span>
              <span className={s.host}>{new URL(p.url).host}</span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
        {OPENINGS.map((o) => {
          const inner = (
            <>
              <span className={s.name}>{o.name}</span>
              <span className={s.summary}>{o.meta}</span>
              <span className={s.host}>{o.to}</span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </>
          );
          return (
            <li key={o.name} className={s.open}>
              {o.href.startsWith("/") ? (
                <Link href={o.href} className={s.row}>
                  {inner}
                </Link>
              ) : (
                <a href={o.href} className={s.row} {...newTab(o.href)}>
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      {hasDrafts && (
        <p className={s.note}>
          A draft list. These are placeholders until the team chooses what to feature.
        </p>
      )}
      <p className={s.note}>
        Building something with {site.name}? Say so on the{" "}
        <a href={EXTERNAL.forumThread} {...newTab(EXTERNAL.forumThread)}>
          community forum
        </a>
        .
      </p>
    </div>
  );
}
