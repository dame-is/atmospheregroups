import type { Metadata } from "next";
import { Breath } from "@/components/motion/Breath";
import { PAGES } from "@/content/pages";
import { PROJECTS } from "@/content/projects";
import { pageMeta } from "@/lib/meta";
import { EXTERNAL } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./projects.module.css";

// Its tab says Projects, as the running head does. A shared link goes by
// the page's top line, which says what the projects have in common.
export const metadata: Metadata = pageMeta({
  title: PAGES.projects.title,
  shareTitle: PAGES.projects.heading,
  description: PAGES.projects.description,
  path: PAGES.projects.href,
});

// The curated directory, from src/content/projects.ts. One ruled row a
// project, its name widening as you point at it, like the ways in on the
// landing page.
export default function ProjectsPage() {
  const hasDrafts = PROJECTS.some((p) => p.draft);
  return (
    <div className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <Breath>{PAGES.projects.heading}</Breath>
        </h1>
        <p className={s.lede}>
          Apps, group hosts and experiments that use the standard, as examples for anyone who wants
          to get involved. The team picks what's shown here.
        </p>
      </header>

      <ul className={s.list}>
        {PROJECTS.map((p) => (
          <li key={p.name}>
            <a href={p.url} className={s.row}>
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
      </ul>

      {hasDrafts && (
        <p className={s.note}>
          A draft list. These are placeholders until the team chooses what to feature.
        </p>
      )}
      <p className={s.note}>
        Building something with {site.name}? Say so on the{" "}
        <a href={EXTERNAL.forumThread}>community forum</a>.
      </p>
    </div>
  );
}
