import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CopyPrompt } from "@/components/build/CopyPrompt";
import { Icon } from "@/components/Icon";
import { Breath } from "@/components/motion/Breath";
import { newTab } from "@/components/site/NewTab";
import { type BriefLink, brief, buildPrompt, fullHref, PROMPT_FILE } from "@/content/build";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import s from "./build.module.css";

export const metadata: Metadata = pageMeta({
  title: PAGES.build.title,
  description: PAGES.build.description,
  path: PAGES.build.href,
});

// Start building: the brief in src/content/build.ts, for people to read and
// for an AI agent to be given. Its title and lede, then first of all the
// button that copies the same words as Markdown, with a line under it that
// gives the page's own address, for an agent that can open it, and the plain
// file. Then each part of the brief as a row of the
// grid, its heading in the first four columns and its words past them, ruled
// off like the projects directory. The pages it points at are rows too, each
// going where it names. The copy button was at the foot until Dame moved it up
// on 2026-12-01, so the page leads with it. The same day, the address lost
// its own copy button, which with the prompt's boxed the words in between
// them; a tap on the address selects all of it. The lede, the part's
// heading and the button's words are Dame's (2026-12-01); the line under the
// button and what the button says once it has copied are drafts for Dame.
export default function BuildPage() {
  const { title, sections } = brief();
  const address = fullHref(PAGES.build.href);
  return (
    <div className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <Breath>{title}</Breath>
        </h1>
        <p className={s.lede}>
          Whether you're a seasoned developer or brand new to making software, this page has you
          covered. Copy it for an AI agent in one click, or read it yourself.
        </p>
      </header>

      <section className={`${s.part} ${s.give}`} aria-labelledby="prompt">
        <h2 id="prompt" className={s.heading}>
          Pass it to your agent
        </h2>
        <div className={s.body}>
          <CopyPrompt
            text={buildPrompt()}
            className={s.copy}
            copied={
              <>
                <span data-ai="title">Copied</span>
                <span data-ai="note">Now paste it into your AI app</span>
                <Icon name="check" size={26} />
              </>
            }
          >
            <span data-ai="title">Copy page</span>
            <span data-ai="note">Formatted as markdown, for any AI app</span>
            <Icon name="copy" size={26} />
          </CopyPrompt>
          <p className={s.note}>
            Or give an agent that can open links this page's address,{" "}
            <span className={s.url}>{address.replace(/^https?:\/\//, "")}</span>. The prompt is also
            a plain text file, <a href={PROMPT_FILE}>prompt.txt</a>.
          </p>
        </div>
      </section>

      {sections.map((section) => (
        <section key={section.id} className={s.part} aria-labelledby={section.id}>
          <h2 id={section.id} className={s.heading}>
            {section.heading}
          </h2>
          <div className={s.body}>
            {section.paragraphs?.map((p) => (
              <p key={p}>{inline(p)}</p>
            ))}
            {section.links?.length ? (
              <ul className={s.links}>
                {section.links.map((l) => (
                  <li key={l.href}>
                    <Way link={l} />
                  </li>
                ))}
              </ul>
            ) : null}
            {section.points?.length ? (
              <ul className={s.points}>
                {section.points.map((p) => (
                  <li key={p}>{inline(p)}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ))}
    </div>
  );
}

// A page the brief points at, as a row: its name, what's there, and where it
// is, with the arrow every way onward carries. A page off the site opens in a
// new tab (NewTab.tsx).
function Way({ link }: { link: BriefLink }) {
  const onSite = link.href.startsWith("/");
  const inner = (
    <>
      <span className={s.name}>{link.name}</span>
      <span className={s.what}>{inline(link.note)}</span>
      <span className={s.where}>
        {onSite ? link.href : new URL(link.href).host}
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </span>
    </>
  );
  // llms-full.txt is a file rather than a page, so it's a plain link.
  return onSite && !link.href.endsWith(".txt") ? (
    <Link href={link.href} className={s.way}>
      {inner}
    </Link>
  ) : (
    <a href={link.href} className={s.way} {...newTab(link.href)}>
      {inner}
    </a>
  );
}

// The brief's words with `code` in backticks, as Markdown writes it, set in
// the code face.
function inline(text: string): ReactNode {
  return text.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one sentence, in order
      <code key={i}>{part}</code>
    ) : (
      part
    ),
  );
}
