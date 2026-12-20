// Each of the site's own pages as Markdown at its address plus index.md (/spec/index.md), as
// llmstxt.org suggests: the words alone, from the pages' sources, without Next's payload or the
// landing page's drawings. Route handlers (index.md/route.ts) write them as files at build time.
//
// The docs have none, since they aren't part of the site (DOCS_SHOWN in src/content/docs.ts).

import {
  BRING,
  BUILT,
  EVERY,
  ITSELF,
  LASTING_WORDS,
  OPENING,
  SURF,
  WAYS,
} from "@/components/landing/copy";
import { buildPrompt, fullHref } from "@/content/build";
import { PAGES } from "@/content/pages";
import {
  LANDING_PLACES,
  LANDING_POOL,
  landingPlaces,
  OPENINGS,
  PROJECTS,
} from "@/content/projects";
import {
  isExtension,
  isHost,
  isStandard,
  KIND,
  type Lexicon,
  STANDARD_PREFIX,
  whatItIs,
} from "./lexicons";
import { proposalForAgents } from "./llms";
import { EXTERNAL, PUBLISHED_HREF } from "./nav";
import {
  commitUrl,
  draftGroups,
  inProposal,
  mentionsOf,
  onHost,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  proposalDate,
  proposalSource,
  publishedAs,
  sameAsPublished,
} from "./proposal";
import { site } from "./site";

/** A Markdown file as a response, for a route handler to return. */
export function markdownResponse(text: string): Response {
  return new Response(`${text.trim()}\n`, {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
}

// A line that says where the page is, under each title.
const from = (path: string) => `The page: ${fullHref(path)}`;

const link = (name: string, path: string, note?: string) =>
  `- [${name}](${fullHref(path)})${note ? `: ${note}` : ""}`;

/** The landing page: its statements in order, the ways in and the projects. */
export function homeMarkdown(): string {
  // Every project the page picks from, since it shows a different few on each visit.
  const { shown, open } = landingPlaces(LANDING_POOL);
  const places = ["no", "one", "two", "three", "four", "five"][LANDING_PLACES] ?? LANDING_PLACES;
  return [
    `# ${site.name}`,
    site.about,
    from("/"),
    ...OPENING.flatMap((o) => [
      `## ${o.title}`,
      "link" in o
        ? `${o.body.trimEnd()} [${o.link.text}](${o.link.href})${"after" in o ? o.after : "."}`
        : o.body,
    ]),
    `## ${EVERY.apps.title}`,
    `${EVERY.apps.lede} The page shows one group, a coffee shop, in app after app. The apps are made up for the picture.`,
    `## ${LASTING_WORDS.title}`,
    LASTING_WORDS.note,
    `## ${ITSELF.flat} ${ITSELF.loud}`,
    ITSELF.note,
    `## ${SURF.line}`,
    SURF.note,
    `## ${BRING.title}`,
    BRING.lede,
    `## ${WAYS.title}.`,
    [
      link(WAYS.build.name, WAYS.build.href, WAYS.build.line),
      link(WAYS.spec.name, WAYS.spec.href, WAYS.spec.line),
    ].join("\n"),
    `## ${BUILT.title}`,
    [
      ...shown.map((p) => `- [${p.name}](${p.url}): ${p.kind}. ${p.summary}`),
      ...open.map((o) => link(o.name, o.href, o.meta)),
    ].join("\n"),
    ...(shown.length > LANDING_PLACES
      ? [`The page shows ${places} of these at a time, picked at random on each visit.`]
      : []),
  ].join("\n\n");
}

/** The spec's page: what this copy is, then the spec as written. */
export async function specMarkdown(): Promise<string> {
  const { repo, commit } = proposalSource();
  return [
    `# ${PAGES.spec.title}`,
    from(PROPOSAL_HREF),
    [
      `- Source: ${repo}`,
      `- This copy: commit ${commit.slice(0, 7)}, ${proposalDate()} (${commitUrl()})`,
      `- Its lexicons: ${fullHref(PROPOSAL_LEXICONS_HREF)}`,
    ].join("\n"),
    await proposalForAgents(0),
  ].join("\n\n");
}

/** The list of the spec's lexicons, by kind, as its page has them. */
export async function specLexiconsMarkdown(): Promise<string> {
  const groups = await draftGroups();
  return [
    `# ${PAGES.specLexicons.title}`,
    PAGES.specLexicons.description,
    from(PROPOSAL_LEXICONS_HREF),
    ...groups.flatMap((g) => [
      `## ${g.title}`,
      g.lexicons.map((l) => link(l.id, l.href, l.description ?? whatItIs(l).short)).join("\n"),
    ]),
  ].join("\n\n");
}

/** The list of the published lexicons: the standard's, the host's and others. */
export function publishedMarkdown(lexicons: Lexicon[]): string {
  const list = (ls: Lexicon[]) =>
    ls.map((l) => link(l.id, l.href, l.description ?? whatItIs(l).short)).join("\n");
  const standard = lexicons.filter(isStandard);
  const host = lexicons.filter((l) => isHost(l) && !isExtension(l));
  const extensions = lexicons.filter(isExtension);
  const others = lexicons.filter((l) => !isStandard(l) && !isHost(l));
  return [
    `# ${PAGES.published.title}`,
    PAGES.published.description,
    from(PUBLISHED_HREF),
    "## The standard",
    `The standard's lexicons, \`${STANDARD_PREFIX}*\`, as lex.atgrp.org publishes them. The spec's own copies: ${fullHref(PROPOSAL_LEXICONS_HREF)}`,
    list(standard),
    ...(host.length
      ? [
          "## The reference host",
          "The reference host at opensocial.fyi publishes its own schemas as `fyi.opensocial.*`. They differ from the standard's in places.",
          list(host),
        ]
      : []),
    ...(extensions.length
      ? [
          "## Host extensions",
          "What the reference host serves beyond the spec, which apps need today.",
          list(extensions),
        ]
      : []),
    ...(others.length
      ? [
          "## From other namespaces",
          "Schemas the ones above refer to, published by atproto and lexicon.community.",
          list(others),
        ]
      : []),
  ].join("\n\n");
}

/**
 * One lexicon's page: what it is, where it comes from, its counterparts, and the schema whole,
 * which says what the page's tables do.
 */
export async function lexiconMarkdown(lexicon: Lexicon): Promise<string> {
  const draft = lexicon.set === "proposal";
  const facts: string[] = [];
  if (draft) {
    const sections = await mentionsOf(lexicon);
    if (sections.length) {
      facts.push(
        `- Named in the spec: ${sections
          .map((m) => `${m.number} ${m.title} (${fullHref(`${PROPOSAL_HREF}#${m.id}`)})`)
          .join("; ")}`,
      );
    }
    if (lexicon.source) facts.push(`- In the spec's repository: ${lexicon.source}`);
    const published = publishedAs(lexicon);
    if (published) {
      const same = sameAsPublished(lexicon, published);
      facts.push(
        `- Published under the same name: ${fullHref(published.href)}${same ? ", the same schema" : ", which differs"}`,
      );
    }
    const host = onHost(lexicon);
    if (host) facts.push(`- The reference host's version: ${host.id}, ${fullHref(host.href)}`);
  } else {
    if (lexicon.resolution) facts.push(`- Published at: ${lexicon.resolution.uri}`);
    const spec = inProposal(lexicon);
    if (spec) {
      const same = sameAsPublished(spec, lexicon);
      facts.push(
        `- In the spec: ${fullHref(spec.href)}${same ? ", the same schema" : ", which differs"}`,
      );
    }
  }
  return [
    `# ${lexicon.id}`,
    lexicon.description ?? KIND[lexicon.kind] ?? lexicon.kind,
    `${whatItIs(lexicon).sentence} The page: ${fullHref(lexicon.href)}`,
    facts.join("\n"),
    draft ? "## The schema in the spec" : "## The schema as published",
    `\`\`\`json\n${JSON.stringify(lexicon.doc, null, 2)}\n\`\`\``,
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** The directory: each project, then the places still open. */
export function projectsMarkdown(): string {
  return [
    `# ${PAGES.projects.heading}`,
    PAGES.projects.description,
    from(PAGES.projects.href),
    PROJECTS.map((p) => `- [${p.name}](${p.url}): ${p.kind}. ${p.summary}`).join("\n"),
    OPENINGS.map((o) => link(o.name, o.href, o.meta)).join("\n"),
    `Building something with ${site.name}? Say so on the community forum: ${EXTERNAL.forumThread}`,
  ].join("\n\n");
}

/** Start building is the prompt already. */
export function buildMarkdown(): string {
  return buildPrompt();
}
