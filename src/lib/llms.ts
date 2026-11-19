// llms.txt and llms-full.txt: the docs as one plain Markdown file each, for
// people's agents, generated at build time from the same MDX as the pages.
// llms-full.txt adds every schema as published. Runs at build time only.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DOC_PAGES } from "@/content/docs";
import { agentPrompt, isPromptName } from "@/content/prompts";
import { badgeHtml, badges } from "./badge";
import { allLexicons } from "./lexicons";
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

const HEAD = `# ${site.name}

> ${site.description}

A proposed standard for groups on atproto. A group is an account (a DID) with a set of permissioned spaces under it: its own identity, members, roles and rules, the same in every app that supports the standard.

These docs name the standard's lexicons \`org.atmosphericgroups.*\`, after this site's domain, which doesn't publish them yet. The proposal's drafts call them \`group.opensocial.*\`, from its earlier name. The reference host publishes the same schemas as \`fyi.opensocial.*\`. Use \`fyi.opensocial.*\` when you call a real host (https://opensocial.fyi): method NSIDs, space types, record \`$type\`s and OAuth scopes. The host's own extensions keep their \`fyi.opensocial.*\` names everywhere.

These docs are a draft, adapted from docs.opensocial.fyi, which Chad Miller wrote. The proposal itself is at https://tangled.org/opensocial.group/proposal, under its earlier name.`;

export function llmsText({ full }: { full: boolean }): string {
  const parts = [HEAD];
  if (!full) parts.push(`Everything below plus every lexicon schema: ${site.url}/llms-full.txt`);

  for (const page of DOC_PAGES) {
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
  }

  return `${parts.join("\n\n")}\n`;
}
