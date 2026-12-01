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
import { site } from "@/lib/site";
import s from "./build.module.css";

export const metadata: Metadata = pageMeta({
  title: PAGES.build.title,
  description: PAGES.build.description,
  path: PAGES.build.href,
});

// Start building: the brief in src/content/build.ts, for people to read and
// for an AI agent to be given. Its title and lede, then each part of the
// brief as a row of the grid, its heading in the first four columns and its
// words past them, ruled off like the projects directory. The pages it points
// at are rows too, each going where it names. At the foot, the button that
// copies the same words as Markdown, and the page's own address, for an agent
// that can open it. The lede and the foot's words are a draft for Dame.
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
          What to read before building with {site.name}, and what to know before writing code. The
          same words are a prompt for an AI agent: <a href="#prompt">copy it</a> at the foot of the
          page, or give the agent this page's address.
        </p>
      </header>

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

      <section className={`${s.part} ${s.foot}`} aria-labelledby="prompt">
        <h2 id="prompt" className={s.heading}>
          Copy the prompt
        </h2>
        <div className={s.body}>
          <p>
            The prompt is this page as Markdown, to paste into any AI app. It opens with a line that
            tells the agent what it's reading and where this page is.
          </p>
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
            <span data-ai="title">Copy prompt</span>
            <span data-ai="note">This page as Markdown</span>
            <Icon name="copy" size={26} />
          </CopyPrompt>
          <p className={s.or}>An agent that can open links can read this page from its address:</p>
          <div className={s.address}>
            <span className={s.url}>{address}</span>
            <CopyPrompt
              text={address}
              className={`btn ${s.copyAddress}`}
              keepSize
              says={{
                copied: "Address copied.",
                failed: "Your browser didn't let the address be copied.",
              }}
              copied={
                <>
                  <Icon name="check" size={18} />
                  Copied
                </>
              }
            >
              <Icon name="copy" size={18} />
              Copy address
            </CopyPrompt>
          </div>
          <p className={s.note}>
            The prompt is also a plain text file, <a href={PROMPT_FILE}>prompt.txt</a>.
          </p>
        </div>
      </section>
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
