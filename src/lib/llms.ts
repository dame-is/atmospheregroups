// llms.txt and llms-full.txt: the spec, and the docs while DOCS_SHOWN is true, as one Markdown file
// each for agents, built from the same sources as the pages at build time. llms-full.txt adds every
// schema, the published ones and the spec's own.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DOC_PAGES, DOCS_SHOWN } from "@/content/docs";
import { badgeHtml, badges } from "./badge";
import { allLexicons, HOST_PREFIX, STANDARD_PREFIX } from "./lexicons";
import { BUILD_HREF, EXTERNAL, markdownHref, PUBLISHED_HREF } from "./nav";
import {
  draftLexicons,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  proposalHref,
  proposalMarkdown,
  proposalSections,
  proposalSource,
} from "./proposal";
import { site } from "./site";

const DOCS_DIR = join(process.cwd(), "src", "app", "(site)", "docs");

// /docs/build/sign-in/ -> src/app/(site)/docs/build/sign-in/page.mdx
function sourceOf(href: string): string | null {
  if (!href.startsWith("/docs/")) return null;
  const rest = href.slice("/docs/".length).replace(/\/$/, "");
  return join(DOCS_DIR, rest, "page.mdx");
}

// Numbers a page's sections as the pages do: each "## " heading outside code gets the page's number
// and its place, so the second on page 1.3 becomes "## 1.3.2 Spaces hold the data".
function numberSections(mdx: string, number: string): string {
  let fenced = false;
  let n = 0;
  return mdx
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) fenced = !fenced;
      if (fenced || !line.startsWith("## ")) return line;
      n += 1;
      return `## ${number}.${n} ${line.slice(3)}`;
    })
    .join("\n");
}

// <Badges /> as a list of the badge files, and <BadgeHtml /> as a code block of the first's HTML.
function badgesMarkdown(): string {
  return badges()
    .map((b) => `- ${b.use}, ${b.width} by ${b.height}: ${site.url}${b.path}`)
    .join("\n");
}

function badgeHtmlMarkdown(): string {
  return `\`\`\`html\n${badgeHtml(badges()[0])}\n\`\`\``;
}

// MDX to plain Markdown: drop the metadata export and the page's title, number its sections, turn
// each <Note> into a paragraph led by its title, push headings down a level so each page sits under
// its own, make the site's links absolute, and write the badges out in full.
function toMarkdown(mdx: string, number: string): string {
  return numberSections(mdx, number)
    .replace(/^export const metadata = \{[\s\S]*?\n\}\n/m, "")
    .replace(/^# .*\n/m, "")
    .replace(/<Note title="([^"]*)">\s*/g, "**$1.** ")
    .replace(/<Note>\s*/g, "")
    .replace(/\s*<\/Note>/g, "")
    .replace(/^(#{2,5}) /gm, "#$1 ")
    .replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${site.url}${path})`)
    .replace(/<Badges \/>/g, () => badgesMarkdown())
    .replace(/<BadgeHtml \/>/g, () => badgeHtmlMarkdown())
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// The spec as its page shows it: each heading numbered as the page numbers it, and each link in
// full. `down` pushes headings down that many levels: 1 here, under "## The spec", and 0 for the
// spec's page as Markdown (src/lib/markdown.ts).
export async function proposalForAgents(down = 1): Promise<string> {
  const sections = await proposalSections();
  const anchors = new Set(sections.map((s) => s.id));
  let fenced = false;
  let i = 0;
  const lines = proposalMarkdown()
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) fenced = !fenced;
      const heading = !fenced && line.match(/^(#{2,3}) (.*)$/);
      if (!heading) return line;
      const section = sections[i++];
      return `${"#".repeat(down)}${heading[1]} ${section?.number ?? ""} ${heading[2]}`;
    });
  if (i !== sections.length) {
    throw new Error(
      "The proposal's headings and its page's sections don't line up (src/lib/llms.ts)",
    );
  }
  return lines
    .join("\n")
    .replace(/\]\(([^)\s]+)\)/g, (_, href: string) => {
      const to = proposalHref(href, anchors);
      if (to.startsWith("#")) return `](${site.url}${PROPOSAL_HREF}${to})`;
      return `](${to.startsWith("/") ? site.url : ""}${to})`;
    })
    .trim();
}

const NAMES = `The standard's lexicons are \`${STANDARD_PREFIX}*\`, as the spec names them and as they're published on the network. The reference host (https://opensocial.fyi) publishes its own versions as \`${HOST_PREFIX}*\`, which differ in places, along with extensions of its own. Check which names a host serves before you call it: method NSIDs, space types, record \`$type\`s and OAuth scopes.`;

// Each of the site's own pages as Markdown (src/lib/markdown.ts), at its address plus index.md.
const at = (path: string) => `${site.url}${markdownHref(path)}`;
const PAGES_MD = `## The pages as Markdown

Every page on the site has a copy in Markdown at its address with \`index.md\` after it, and names it in its head as an alternate of type \`text/markdown\`.

- [The landing page](${at("/")})
- [Start building](${at(BUILD_HREF)}): what to read first, and the prompt for an agent
- [The spec](${at(PROPOSAL_HREF)})
- [The spec's lexicons](${at(PROPOSAL_LEXICONS_HREF)}), and one for each of them, as ${at(`${PROPOSAL_LEXICONS_HREF}org-atgrp-space/`)}
- [Published lexicons](${at(PUBLISHED_HREF)}), and one for each of them
- [Projects](${at("/projects/")})`;

// Start building (src/content/build.ts), for an agent that came here first.
const BUILD = `What to read before building with ${site.name}, and what an AI agent helping someone should do first: ${site.url}${BUILD_HREF}`;

const HEAD = DOCS_SHOWN
  ? `# ${site.name}

> ${site.description}

An open spec for groups on atproto. A group is an account (a DID) with a set of permissioned spaces under it: its own identity, members, roles and rules, the same in every app that supports the standard.

${NAMES}

${BUILD}

The spec comes first, as written. The docs follow, and they describe the reference host's \`${HOST_PREFIX}*\` schemas, from an earlier draft. They are adapted from docs.opensocial.fyi, which Chad Miller wrote. The spec itself is at ${EXTERNAL.proposal}.`
  : `# ${site.name}

> ${site.description}

An open spec for groups on atproto. A group is an account (a DID) with a set of permissioned spaces under it: its own identity, members, roles and rules, the same in every app that supports the standard.

${NAMES}

${BUILD}

The spec follows, as written. It is kept at ${EXTERNAL.proposal}.`;

export async function llmsText({ full }: { full: boolean }): Promise<string> {
  const parts = [HEAD];
  if (!full) {
    parts.push(
      `Everything below plus every lexicon schema, published and in the spec: ${site.url}/llms-full.txt`,
    );
  }
  parts.push(PAGES_MD);

  const { commit } = proposalSource();
  parts.push(
    `## The spec\n\n${site.url}${PROPOSAL_HREF}\n\nFrom ${EXTERNAL.proposal} at commit ${commit.slice(0, 7)}.\n\n${await proposalForAgents()}`,
  );

  for (const page of DOCS_SHOWN ? DOC_PAGES : []) {
    const file = sourceOf(page.href);
    if (!file) continue;
    const body = toMarkdown(readFileSync(file, "utf8"), page.number);
    parts.push(`## ${page.number} ${page.title}\n\n${site.url}${page.href}\n\n${body}`);
  }

  if (full) {
    const schemas = allLexicons().map(
      (l) =>
        `### ${l.id}\n\n${site.url}${l.href}\n\n\`\`\`json\n${JSON.stringify(l.doc, null, 2)}\n\`\`\``,
    );
    parts.push(
      `## Lexicon schemas\n\nEvery schema the reference pages are made from, exactly as published: the standard's under \`${STANDARD_PREFIX}*\`, the reference host's under \`${HOST_PREFIX}*\`, and the other namespaces they refer to.\n\n${schemas.join("\n\n")}`,
    );
    const drafts = draftLexicons().map(
      (l) =>
        `### ${l.id}\n\n${site.url}${l.href}\n\n\`\`\`json\n${JSON.stringify(l.doc, null, 2)}\n\`\`\``,
    );
    parts.push(
      `## The spec's schemas\n\nEvery schema the spec defines, exactly as it is in the spec's repository. The ones published under the same names above may differ from them.\n\n${drafts.join("\n\n")}`,
    );
  }

  return `${parts.join("\n\n")}\n`;
}
