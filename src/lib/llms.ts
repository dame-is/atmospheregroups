// llms.txt and llms-full.txt: the spec (which calls itself a proposal)
// and the docs as one plain Markdown file each, for people's agents,
// generated at build time from the same sources as the pages. llms-full.txt
// adds every schema, the published ones and the spec's drafts. While the docs
// aren't part of the site (DOCS_SHOWN in src/content/docs.ts), they're left
// out, which leaves the spec and the schemas. Runs at build time only.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DOC_PAGES, DOCS_SHOWN } from "@/content/docs";
import { agentPrompt, isPromptName } from "@/content/prompts";
import { badgeHtml, badges } from "./badge";
import { allLexicons } from "./lexicons";
import { EXTERNAL } from "./nav";
import {
  draftLexicons,
  PROPOSAL_HREF,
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

// One of the agent quick start's prompts (<AgentPrompt name="..." />, on
// /docs/quick-start/): what it does, then the prompt as a code block.
function promptMarkdown(name: string): string {
  if (!isPromptName(name)) {
    throw new Error(`No agent prompt named "${name}" (src/content/prompts.ts)`);
  }
  const p = agentPrompt(name);
  return `${p.blurb}\n\n\`\`\`markdown\n${p.text.trim()}\n\`\`\``;
}

// Number a page's sections the way the pages do (src/content/docs.ts): each
// heading of the page's own sections, outside code, gets the page's number and
// its place. "## Spaces hold the data" on page 1.3 becomes "## 1.3.2 Spaces
// hold the data" if it's the second.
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

// The works-with badges (<Badges />, on /docs/build/badge/) as a list of
// their files, and the HTML for the first (<BadgeHtml />) as a code block.
function badgesMarkdown(): string {
  return badges()
    .map((b) => `- ${b.use}, ${b.width} by ${b.height}: ${site.url}${b.path}`)
    .join("\n");
}

function badgeHtmlMarkdown(): string {
  return `\`\`\`html\n${badgeHtml(badges()[0])}\n\`\`\``;
}

// MDX to plain Markdown: drop the metadata export and the page's own title,
// number the page's sections, turn each <Note> into a paragraph led by its
// title, push headings down a level so each page sits under its own, make the
// site's links absolute, and write each agent prompt and the badges out in
// full.
function toMarkdown(mdx: string, number: string): string {
  return numberSections(mdx, number)
    .replace(/^export const metadata = \{[\s\S]*?\n\}\n/m, "")
    .replace(/^# .*\n/m, "")
    .replace(/<Note title="([^"]*)">\s*/g, "**$1.** ")
    .replace(/<Note>\s*/g, "")
    .replace(/\s*<\/Note>/g, "")
    .replace(/^(#{2,5}) /gm, "#$1 ")
    .replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${site.url}${path})`)
    .replace(/<AgentPrompt name="(\w+)" \/>/g, (_, name: string) => promptMarkdown(name))
    .replace(/<Badges \/>/g, () => badgesMarkdown())
    .replace(/<BadgeHtml \/>/g, () => badgeHtmlMarkdown())
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// The proposal as its page shows it (src/lib/proposal.ts): each heading
// pushed down under the proposal's own and numbered as the page numbers it,
// and each link written out in full.
async function proposalForAgents(): Promise<string> {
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
      return `#${heading[1]} ${section?.number ?? ""} ${heading[2]}`;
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

const NAMES = `The spec's drafts name the standard's lexicons \`group.opensocial.*\`, from its earlier name. This site shows them as \`org.atmospheregroups.*\`, after its domain, which doesn't publish them yet. The reference host publishes the same schemas as \`fyi.opensocial.*\`. Use \`fyi.opensocial.*\` when you call a real host (https://opensocial.fyi): method NSIDs, space types, record \`$type\`s and OAuth scopes. The host's own extensions keep their \`fyi.opensocial.*\` names everywhere.`;

const HEAD = DOCS_SHOWN
  ? `# ${site.name}

> ${site.description}

An open spec for groups on atproto. A group is an account (a DID) with a set of permissioned spaces under it: its own identity, members, roles and rules, the same in every app that supports the standard.

${NAMES}

The spec comes first, as written, under its earlier name. The docs follow. They are adapted from docs.opensocial.fyi, which Chad Miller wrote. The spec itself is at ${EXTERNAL.proposal}.`
  : `# ${site.name}

> ${site.description}

An open spec for groups on atproto. A group is an account (a DID) with a set of permissioned spaces under it: its own identity, members, roles and rules, the same in every app that supports the standard.

${NAMES}

The spec follows, as written, under its earlier name. It calls itself a proposal. It is kept at ${EXTERNAL.proposal}.`;

export async function llmsText({ full }: { full: boolean }): Promise<string> {
  const parts = [HEAD];
  if (!full) {
    parts.push(
      `Everything below plus every lexicon schema, published and drafted: ${site.url}/llms-full.txt`,
    );
  }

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
        `### ${l.publishedId}\n\n${site.url}${l.href}\n\n\`\`\`json\n${JSON.stringify(l.published, null, 2)}\n\`\`\``,
    );
    parts.push(
      `## Lexicon schemas\n\nEvery schema the reference pages are made from, exactly as published under \`fyi.opensocial.*\` and the other namespaces they refer to.\n\n${schemas.join("\n\n")}`,
    );
    const drafts = draftLexicons().map(
      (l) =>
        `### ${l.id}\n\n${site.url}${l.href}\n\n\`\`\`json\n${JSON.stringify(l.published, null, 2)}\n\`\`\``,
    );
    parts.push(
      `## The spec's draft schemas\n\nEvery schema the spec defines, exactly as drafted in its repository under \`group.opensocial.*\`. The published schemas above may differ from them.\n\n${drafts.join("\n\n")}`,
    );
  }

  return `${parts.join("\n\n")}\n`;
}
