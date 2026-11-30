import Link from "next/link";
import type { ReactNode } from "react";
import type { NavPage, NavSection } from "@/components/docs/ContentsNav";
import { DocsFrame } from "@/components/docs/DocsFrame";
import s from "@/components/docs/docs.module.css";
import { newTab, out } from "@/components/site/NewTab";
import { PUBLISHED_HREF } from "@/lib/nav";
import {
  AUTHORS,
  commitUrl,
  draftGroups,
  onTangled,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  proposalDate,
  proposalSource,
  shortName,
} from "@/lib/proposal";
import { site } from "@/lib/site";
import { ProposalNav } from "./ProposalNav";

/**
 * The spec's pages in reading order: its text, the list of its lexicons, then
 * each one by kind, and last the published schemas, the standard's and the
 * reference host's, which are read with it while the docs aren't part of the
 * site.
 */
export async function proposalContents(): Promise<NavSection[]> {
  const groups = await draftGroups();
  return [
    {
      title: "The spec",
      pages: [
        { title: "Full text", href: PROPOSAL_HREF },
        { title: "All its lexicons", href: PROPOSAL_LEXICONS_HREF },
      ],
    },
    ...groups.map((g) => ({
      title: g.title,
      pages: g.lexicons.map((l) => ({ title: shortName(l), href: l.href })),
    })),
    {
      title: "On the network",
      pages: [{ title: "Published lexicons", href: PUBLISHED_HREF }],
    },
  ];
}

// The spec's pages, in the docs' frame: its contents down the left
// (ProposalNav.tsx), the page, and its sections down the right, with anything
// in `rail` under them. Under each of the spec's own pages, where it came from
// and the pages either side, as the docs have. The published schemas' pages
// (src/app/(site)/reference/lexicons/) sit in the same frame with `published`,
// which leaves that foot off, since they don't come from the spec. They were
// in the docs' frame until the docs were taken out of the site for the launch
// (docs/hosting.md).
export async function ProposalFrame({
  href,
  children,
  rail,
  numbered = false,
  published = false,
}: {
  /** The page's own address, to place it in the list. */
  href: string;
  children: ReactNode;
  rail?: ReactNode;
  /** Number the page's sections, as the proposal's text does. */
  numbered?: boolean;
  /** One of the published schemas' pages, which has no foot. */
  published?: boolean;
}) {
  const sections = await proposalContents();
  const pages = sections.flatMap((section) => section.pages);
  const i = pages.findIndex((p) => p.href === href);
  return (
    <DocsFrame
      nav={<ProposalNav sections={sections} />}
      foot={published ? null : <Foot href={href} prev={pages[i - 1]} next={pages[i + 1]} />}
      rail={rail}
      numbered={numbered}
    >
      {children}
    </DocsFrame>
  );
}

function list(names: string[]): string {
  return names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

// Where the page came from, which commit of the spec, who it's by and under
// what license, as CC BY asks. On paper, the page's own address instead of
// the pages around it. The words are a draft for Dame.
function Foot({ href, prev, next }: { href: string; prev?: NavPage; next?: NavPage }) {
  const { repo, commit } = proposalSource();
  return (
    <footer className={s.docFoot}>
      <p className={s.credit}>
        From{" "}
        <a href={repo} {...newTab(repo)}>
          the spec on tangled
        </a>
        , at commit{" "}
        <a href={commitUrl()} {...newTab(commitUrl())}>
          {commit.slice(0, 7)}
        </a>{" "}
        of {proposalDate()}, with commits by {list(AUTHORS)}.{" "}
        {href === PROPOSAL_HREF ? (
          <>
            The words are the spec's own, under{" "}
            <a {...out(onTangled("LICENSE-CC-BY-4.0.txt"))}>CC BY 4.0</a>. This site joins its
            README and spec.md into one page, leaves out the second copy of its status note and the
            pointers between the two files, and links each lexicon's name to its page.
          </>
        ) : (
          <>
            The schemas are the spec's, under <a {...out(onTangled("LICENSE-MIT.txt"))}>MIT</a>,
            shown as they are in its repository.
          </>
        )}
      </p>
      <p className={s.address}>
        {site.url.replace(/^https?:\/\//, "")}
        {href}
      </p>
      <ul className={s.pager}>
        {prev ? (
          <li>
            <Link href={prev.href} className={s.prev}>
              <span className={s.pagerHint}>Before this</span>
              <span className={s.pagerTitle}>{prev.title}</span>
            </Link>
          </li>
        ) : (
          <li />
        )}
        {next ? (
          <li>
            <Link href={next.href} className={s.next}>
              <span className={s.pagerHint}>Next</span>
              <span className={s.pagerTitle}>{next.title}</span>
            </Link>
          </li>
        ) : null}
      </ul>
    </footer>
  );
}
