import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { PageShell } from "@/components/PageShell";
import { PROJECTS } from "@/content/projects";
import { EXTERNAL } from "@/lib/nav";
import s from "./projects.module.css";

export const metadata: Metadata = {
  title: "Projects",
  description: "Apps, hosts and experiments that use Open Social.",
};

export default function ProjectsPage() {
  const hasDrafts = PROJECTS.some((p) => p.draft);
  return (
    <PageShell label="Projects">
      <div className={s.intro}>
        <h1 className={`display ${s.title}`}>Already using Open Social</h1>
        <p>
          Apps, group hosts and experiments that use the standard. The team picks what to show here,
          as examples for anyone who wants to get involved.
        </p>
      </div>
      <div className={s.grid}>
        {PROJECTS.map((p) => (
          <a key={p.name} href={p.url} className={s.card}>
            <span className={s.kind}>{p.kind}</span>
            <h2>{p.name}</h2>
            <p>{p.summary}</p>
            <span className={s.visit}>
              {new URL(p.url).host} <Icon name="arrow" size={16} />
            </span>
          </a>
        ))}
      </div>
      {hasDrafts && <p className={s.note}>Draft list. The team will choose what to feature.</p>}
      <p className={s.suggest}>
        Building something with Open Social? Say so on the{" "}
        <a href={EXTERNAL.forumThread}>community forum</a>.
      </p>
    </PageShell>
  );
}
