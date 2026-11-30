// The proposal for Atmosphere Groups, which the site calls the spec and shows
// under /spec/ (it was at /proposal/ until 2026-11-24, and src/app/proposal/
// sends old links on): its text and its draft lexicons, from the copy in proposal/ (made by
// `pnpm proposal update`, scripts/proposal.mjs). Runs at build time only.
//
// The spec is someone else's document, kept on tangled, so the site shows it
// as written: its words, its names (org.atgrp.*) and its headings. It's
// licensed CC BY 4.0, its lexicons MIT. What the site does to it:
//
// - Its README and spec.md become one page, with spec.md in place of the
//   README's section that points to it ("Read the spec"). Left out are both
//   titles, the sentence in spec.md that points back to the README, and
//   spec.md's status note, which repeats the README's word for word.
//   spec.md's opening paragraphs go under a heading of the site's, "The
//   model", taken from their first sentence.
// - Links between its files go to the same place on this site, a link to an
//   anchor that has moved goes to where it is now (MOVED), and a link to any
//   other file in its repository goes to that file on tangled at the same
//   commit. A link to an anchor that's nowhere stops the build, so a change
//   upstream that breaks one is caught when the copy is updated.
// - A lexicon's name, in code, links to its page: a full name anywhere, and
//   a short one (`about`, `mod.submitReport`) in the tables, which name most
//   of them that way.
//
// Its lexicons get a page each, built by the same component as the published
// schemas' (src/components/LexiconDoc.tsx), with `set: "proposal"`. The code
// calls them drafts, as it did when the spec's were the only ones under its
// names; since 2026-11-30 lex.atgrp.org publishes the same schemas.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import rehypeShiki from "@shikijs/rehype";
import type { Element, ElementContent, Root, RootContent } from "hast";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import {
  getLexicon,
  HOST_PREFIX,
  kindOf,
  type Lexicon,
  readSchemas,
  refIn,
  STANDARD_PREFIX,
  sameSchema,
} from "./lexicons";
import { SPEC_HREF, SPEC_LEXICONS_HREF } from "./nav";

const DIR = join(process.cwd(), "proposal");

/**
 * What the spec names its lexicons under: the standard's namespace. It was
 * group.opensocial., from the earlier name, until 2026-11-25.
 */
export const PROPOSAL_PREFIX = STANDARD_PREFIX;

export const PROPOSAL_HREF = SPEC_HREF;
export const PROPOSAL_LEXICONS_HREF = SPEC_LEXICONS_HREF;

// The people whose commits make up the proposal's history, by name.
// `pnpm proposal update` lists who it finds there, by the names they commit
// under, to check against this.
export const AUTHORS = ["Daniel Holmgren", "Bryan Newbold"];

// Anchors the spec links to that its headings no longer make, and the
// heading each one is now. Empty since 2026-11-25, when the spec fixed its
// one stale link.
const MOVED: Record<string, string> = {};

// ------------------------------------------------------------- the copy

export interface ProposalSource {
  /** The repository on tangled. */
  repo: string;
  /** The commit the copy is of. */
  commit: string;
  /** That commit's date, as its author made it. */
  date: string;
}

let source: ProposalSource | undefined;

export function proposalSource(): ProposalSource {
  source ??= JSON.parse(readFileSync(join(DIR, "source.json"), "utf8"));
  return source as ProposalSource;
}

/** A file or folder in the proposal's repository on tangled, at the copy's commit. */
export function onTangled(path: string): string {
  const { repo, commit } = proposalSource();
  const clean = path.replace(/^\.\//, "");
  if (!clean) return `${repo}/tree/${commit}`;
  return `${repo}/${clean.endsWith("/") ? "tree" : "blob"}/${commit}/${clean.replace(/\/$/, "")}`;
}

export function commitUrl(): string {
  const { repo, commit } = proposalSource();
  return `${repo}/commit/${commit}`;
}

/** The date of the copy's commit, as 22 November 2026. */
export function proposalDate(): string {
  // The day where the author was, which is the date in the timestamp.
  const day = proposalSource().date.slice(0, 10);
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// ------------------------------------------------------------ the drafts

export function draftHref(id: string): string {
  return `${PROPOSAL_LEXICONS_HREF}${id.replaceAll(".", "-")}/`;
}

let drafts: Map<string, Lexicon> | undefined;

function loadDrafts(): Map<string, Lexicon> {
  if (drafts) return drafts;
  const found = readSchemas(join(DIR, "lexicons")).map(({ path, doc }): Lexicon => {
    return {
      set: "proposal",
      id: doc.id,
      href: draftHref(doc.id),
      doc,
      kind: kindOf(doc),
      description: doc.defs.main?.description ?? doc.description,
      listed: true,
      source: onTangled(`lexicons/${path}`),
    };
  });
  drafts = new Map(found.sort((a, b) => a.id.localeCompare(b.id)).map((l) => [l.id, l]));
  return drafts;
}

export function draftLexicons(): Lexicon[] {
  return [...loadDrafts().values()];
}

export function getDraft(id: string): Lexicon | undefined {
  return loadDrafts().get(id);
}

export function getDraftBySlug(slug: string): Lexicon | undefined {
  return draftLexicons().find((l) => l.href === draftHref(slug));
}

export function draftSlug(lexicon: Lexicon): string {
  return lexicon.id.replaceAll(".", "-");
}

/** A draft's name without the prefix: about, mod.submitReport. */
export function shortName(lexicon: Lexicon): string {
  return lexicon.id.startsWith(PROPOSAL_PREFIX)
    ? lexicon.id.slice(PROPOSAL_PREFIX.length)
    : lexicon.id;
}

/**
 * A ref's link target from a draft: another draft's page, or for a schema
 * from another namespace, such as com.atproto.label.defs, its page in the
 * reference if it's there.
 */
export function draftRefHref(ref: string, fromId: string): string | null {
  return refIn(ref, fromId, (id) =>
    id.startsWith(PROPOSAL_PREFIX) ? getDraft(id)?.href : getLexicon(id)?.href,
  );
}

/** The schema published on the network under the same NSID, if there is one. */
export function publishedAs(draft: Lexicon): Lexicon | undefined {
  return getLexicon(draft.id);
}

/** Whether a draft and the schema published under its NSID say the same thing. */
export function sameAsPublished(draft: Lexicon, published: Lexicon): boolean {
  return sameSchema(draft.doc, published.doc);
}

/** The reference host's schema of the same short name, if it publishes one. */
export function onHost(draft: Lexicon): Lexicon | undefined {
  if (!draft.id.startsWith(PROPOSAL_PREFIX)) return undefined;
  return getLexicon(HOST_PREFIX + shortName(draft));
}

/**
 * The spec's own copy of a published schema: the one with its NSID, or for
 * one of the reference host's, the one with its short name.
 */
export function inProposal(published: Lexicon): Lexicon | undefined {
  if (published.id.startsWith(PROPOSAL_PREFIX)) return getDraft(published.id);
  if (!published.id.startsWith(HOST_PREFIX)) return undefined;
  return getDraft(PROPOSAL_PREFIX + published.id.slice(HOST_PREFIX.length));
}

// -------------------------------------------------------------- the text

function read(file: string): string {
  return readFileSync(join(DIR, file), "utf8");
}

/** A Markdown file without its title, the first line that starts with "# ". */
function untitled(md: string): string {
  return md.replace(/^# .*\n/m, "");
}

/** A Markdown file without the section under "## <title>", up to the next "## ". */
function without(md: string, title: string): string {
  const start = md.search(new RegExp(`^## ${title}\\s*$`, "m"));
  if (start < 0) return md;
  const rest = md.slice(start + 3);
  const next = rest.search(/^## /m);
  return next < 0 ? md.slice(0, start) : md.slice(0, start) + rest.slice(next);
}

/** The first block quote in a Markdown file, as written, if it has one. */
function firstQuote(md: string): string | undefined {
  return md.match(/^(?:>.*\n)+/m)?.[0];
}

/** A Markdown file with the section under "## <title>" swapped for `instead`. */
function replacing(md: string, title: string, instead: string): string {
  const start = md.search(new RegExp(`^## ${title}\\s*$`, "m"));
  if (start < 0) throw new Error(`The spec's README has no "${title}" section any more`);
  const rest = without(md.slice(start), title);
  return `${md.slice(0, start)}${instead.trim()}\n\n${rest}`;
}

/** The README and spec.md as one Markdown document, as the page shows it. */
export function proposalMarkdown(): string {
  const readme = untitled(read("README.md"));
  let body = untitled(read("spec.md")).replace(
    / ?See the \[project README\]\(README\.md\)[^.\n]*\./,
    "",
  );
  const status = firstQuote(readme);
  if (status && body.includes(status)) body = body.replace(status, "");
  return `${replacing(readme, "Read the spec", `## The model\n\n${body.trim()}`).trim()}\n`;
}

/**
 * Where a link in the proposal goes on this site, given the anchors its page
 * has. Other sites' links are left alone.
 */
export function proposalHref(href: string, anchors: Set<string>): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
  if (href.startsWith("#")) {
    const id = decodeURIComponent(href.slice(1));
    if (anchors.has(id)) return href;
    const moved = MOVED[id];
    if (moved && anchors.has(moved)) return `#${moved}`;
    throw new Error(
      `The proposal links to #${id}, which isn't on its page. If the heading moved, add it to MOVED in src/lib/proposal.ts.`,
    );
  }
  const [path, hash] = href.replace(/^\.\//, "").split("#");
  const anchor = hash ? `#${hash}` : "";
  if (path === "README.md") return hash ? proposalHref(anchor, anchors) : PROPOSAL_HREF;
  if (path === "spec.md") return proposalHref(anchor || "#the-model", anchors);
  if (/^lexicons\/(org\/atgrp\/?)?$/.test(path)) return PROPOSAL_LEXICONS_HREF;
  const schema = path.match(/^lexicons\/(.+)\.json$/);
  const draft = schema && getDraft(schema[1].replaceAll("/", "."));
  if (draft) return draft.href;
  return `${onTangled(path)}${anchor}`;
}

// The text in a node and everything in it.
function textOf(node: RootContent | ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

function isElement(node: RootContent | ElementContent, tag?: string): node is Element {
  return node.type === "element" && (!tag || node.tagName === tag);
}

// The draft a name in code stands for: a full name, with or without a
// record key after it (org.atgrp.meta/self), or with `short`, one
// without its prefix (`about`, `mod.submitReport`). The text names most drafts the short way,
// so that counts toward where each is named. Only the tables' short names
// are linked, as the docs' tables link theirs, so the prose isn't strung
// with links.
function draftNamed(code: string, short: boolean): Lexicon | undefined {
  const name = code.trim().replace(/\/self$/, "");
  if (name.startsWith(PROPOSAL_PREFIX)) return getDraft(name);
  if (short && /^[A-Za-z]+(\.[A-Za-z]+)*$/.test(name)) return getDraft(PROPOSAL_PREFIX + name);
  return undefined;
}

// Every element in a tree, with whether it's in a table, a link or a block of
// code, for the plugins below.
function eachElement(
  parent: Root | Element,
  visit: (el: Element, parent: Root | Element, at: { table: boolean; skip: boolean }) => void,
  at = { table: false, skip: false },
) {
  for (const child of [...parent.children]) {
    if (!isElement(child)) continue;
    visit(child, parent, at);
    eachElement(child, visit, {
      table: at.table || child.tagName === "td" || child.tagName === "th",
      skip: at.skip || child.tagName === "pre" || child.tagName === "a",
    });
  }
}

// rehype: send each link where it goes on this site (proposalHref).
function fixLinks() {
  return (tree: Root) => {
    const anchors = new Set<string>();
    eachElement(tree, (el) => {
      if (typeof el.properties.id === "string") anchors.add(el.properties.id);
    });
    eachElement(tree, (el) => {
      if (el.tagName === "a" && typeof el.properties.href === "string") {
        el.properties.href = proposalHref(el.properties.href, anchors);
      }
    });
  };
}

// rehype: link the lexicons' names to their pages.
function linkNames() {
  return (tree: Root) => {
    eachElement(tree, (el, parent, at) => {
      if (el.tagName !== "code" || at.skip) return;
      const draft = draftNamed(textOf(el), at.table);
      if (!draft) return;
      const i = parent.children.indexOf(el);
      parent.children[i] = {
        type: "element",
        tagName: "a",
        properties: { href: draft.href },
        children: [el],
      };
    });
  };
}

let tree: Promise<Root> | undefined;

/**
 * The proposal as an HTML tree, ready for the page (ProposalText.tsx): its
 * links sent where they go on this site, the lexicons' names linked, and its
 * code highlighted the way the docs' is (next.config.ts).
 */
export function proposalTree(): Promise<Root> {
  tree ??= (async () => {
    const processor = unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeSlug)
      .use(fixLinks)
      .use(linkNames)
      .use(rehypeShiki, {
        themes: { light: "vitesse-light", dark: "vitesse-dark" },
        defaultColor: false,
      });
    return (await processor.run(processor.parse(proposalMarkdown()))) as Root;
  })();
  return tree;
}

export interface ProposalSection {
  id: string;
  title: string;
  /** Counted the way the page counts them (prose.module.css): 5, or 13.2. */
  number: string;
  depth: 2 | 3;
}

interface Walked {
  sections: ProposalSection[];
  /** Each draft's id, with the sections that name it, in order. */
  mentions: Map<string, ProposalSection[]>;
  /** Each draft's id, with how many names come before its first, anywhere. */
  first: Map<string, number>;
  /** The same, counting only the tables at the end ("at a glance"). */
  firstInTables: Map<string, number>;
}

let walked: Promise<Walked> | undefined;

// The page's sections, numbered as the page numbers them, which of them name
// each draft, and where each is first named. Only the tree's own headings
// count, as on the page, where only the article's own h2s and h3s are
// numbered. A section is the stretch from its heading to the next of either
// kind, so a draft named under 13.2 counts there and not in 13. Names in the
// opening, before the first heading, count toward the order but not as a
// section.
function walk(): Promise<Walked> {
  walked ??= proposalTree().then((root) => {
    const sections: ProposalSection[] = [];
    const mentions = new Map<string, ProposalSection[]>();
    const first = new Map<string, number>();
    const firstInTables = new Map<string, number>();
    let h2 = 0;
    let h3 = 0;
    let here: ProposalSection | undefined;
    let atGlance = false;
    let n = 0;

    const note = (node: RootContent | ElementContent) => {
      if (!isElement(node)) return;
      if (node.tagName === "code") {
        const draft = draftNamed(textOf(node), true);
        if (draft) {
          n += 1;
          if (!first.has(draft.id)) first.set(draft.id, n);
          if (atGlance && !firstInTables.has(draft.id)) firstInTables.set(draft.id, n);
          const list = mentions.get(draft.id) ?? [];
          if (here && !list.includes(here)) list.push(here);
          mentions.set(draft.id, list);
        }
      }
      if (node.tagName === "pre") return;
      for (const child of node.children) note(child);
    };

    for (const node of root.children) {
      if (isElement(node, "h2") || isElement(node, "h3")) {
        const depth = node.tagName === "h2" ? 2 : 3;
        if (depth === 2) {
          h2 += 1;
          h3 = 0;
          atGlance = /at-a-glance$/.test(String(node.properties.id));
        } else {
          h3 += 1;
        }
        here = {
          id: String(node.properties.id),
          title: textOf(node),
          number: depth === 2 ? `${h2}` : `${h2}.${h3}`,
          depth,
        };
        sections.push(here);
        continue;
      }
      note(node);
    }
    return { sections, mentions, first, firstInTables };
  });
  return walked;
}

/**
 * The spec's first sentence, as plain words: its page's lede is the paragraph
 * that sentence opens (ProposalText.tsx), so it's what the page says about
 * itself in search results and link previews (src/app/(site)/spec/page.tsx).
 * Undefined if the spec opens with a heading, or with anything but a sentence.
 */
export async function specLede(): Promise<string | undefined> {
  const root = await proposalTree();
  const first = root.children.find(
    (n) => n.type === "element" && (n.tagName === "p" || /^h[1-6]$/.test(n.tagName)),
  );
  if (first?.type !== "element" || first.tagName !== "p") return undefined;
  const text = textOf(first).replace(/\s+/g, " ").trim();
  return text.match(/^.+?[.!?](?=\s|$)/)?.[0];
}

export async function proposalSections(): Promise<ProposalSection[]> {
  return (await walk()).sections;
}

/** The sections of the proposal that name a draft. */
export async function mentionsOf(lexicon: Lexicon): Promise<ProposalSection[]> {
  return (await walk()).mentions.get(lexicon.id) ?? [];
}

// The drafts by what they are, the way the proposal's tables at the end
// sort them. Each goes in the first group it fits, and the rest under
// shared definitions.
const GROUPS: { title: string; has: (l: Lexicon) => boolean }[] = [
  { title: "Spaces", has: (l) => l.kind === "space" },
  { title: "Records", has: (l) => l.kind === "record" },
  { title: "Space policy", has: (l) => l.id === `${PROPOSAL_PREFIX}policy` },
  { title: "Permission sets", has: (l) => l.kind === "permission-set" },
  {
    title: "Methods",
    has: (l) => ["query", "procedure", "subscription"].includes(l.kind),
  },
];

export interface DraftGroup {
  title: string;
  lexicons: Lexicon[];
}

/** Some kinds of draft by name, for a list of them outside the spec. */
export interface DraftNames {
  title: string;
  names: { name: string; href: string }[];
}

/**
 * The drafts of the kinds named, by their titles in draftGroups, each by its
 * short name and its page, in the same order: for the list in the landing
 * page's Get started (WAYS in Liftoff's copy.ts).
 */
export async function draftNames(kinds: readonly string[]): Promise<DraftNames[]> {
  const groups = await draftGroups();
  return kinds.flatMap((title) => {
    const group = groups.find((g) => g.title === title);
    if (!group) return [];
    return [{ title, names: group.lexicons.map((l) => ({ name: shortName(l), href: l.href })) }];
  });
}

/**
 * The drafts in groups, each group in the order of the proposal's tables at
 * the end ("at a glance"). Any the tables leave out follow, in the order the
 * text first names them, and any it never names come last, by name.
 */
export async function draftGroups(): Promise<DraftGroup[]> {
  const { first, firstInTables } = await walk();
  const later = Number.MAX_SAFE_INTEGER / 4;
  const order = (l: Lexicon) => firstInTables.get(l.id) ?? later + (first.get(l.id) ?? later);
  const left = new Set(draftLexicons());
  const groups: DraftGroup[] = [];
  for (const g of [...GROUPS, { title: "Shared definitions", has: () => true }]) {
    const lexicons = [...left].filter(g.has);
    for (const l of lexicons) left.delete(l);
    lexicons.sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));
    if (lexicons.length) groups.push({ title: g.title, lexicons });
  }
  return groups;
}
