// Loads the lexicon schemas in lexicons/ (fetched by `pnpm lexicons`, pinned
// in lexicons.json) for the reference pages. Runs at build time only.
//
// The site shows the standard's lexicons under its own domain, as
// org.atmosphericgroups.*. Nothing is published under that name yet: the
// schemas on the network are the reference host's, published as
// fyi.opensocial.*, and the proposal's drafts are named group.opensocial.*.
// Pages show the site's name and say where the schema is published, as the
// old site did. The host's own extensions aren't part of the standard, so
// they keep their published names (HOST_EXTENSIONS). Whether these are the
// right schemas to show is open (docs/lexicons.md). The raw JSON on each page
// is left as published.
//
// The proposal's own drafts are a second set, with pages of their own under
// /proposal/lexicons/ (src/lib/proposal.ts). They're read with readSchemas
// below and take the same shape, with `set` telling the two apart.

import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { STANDARD_PREFIX } from "./site";

export const PUBLISHED_PREFIX = "fyi.opensocial.";
// The name the site shows them under is set with its name and domain.
export { STANDARD_PREFIX };

// What the reference host serves beyond the proposal that apps need today
// (/docs/reference/extensions/). Shown under their published names.
export const HOST_EXTENSIONS = new Set([
  "listGroups",
  "getGroupAuth",
  "getJoinRequest",
  "provisionGroup",
  "basePermissions",
]);

// biome-ignore lint/suspicious/noExplicitAny: lexicon defs are open-ended JSON
export type LexDef = Record<string, any>;

export interface LexiconDoc {
  lexicon: 1;
  id: string;
  description?: string;
  defs: Record<string, LexDef>;
}

export interface Lexicon {
  /** The schemas on the network, or the proposal's drafts (src/lib/proposal.ts). */
  set: "published" | "proposal";
  /** The NSID it's published under, e.g. fyi.opensocial.declaration. */
  publishedId: string;
  /** The NSID the site shows, e.g. org.atmosphericgroups.declaration. */
  id: string;
  /** The page's URL, e.g. /reference/lexicons/org-atmosphericgroups-declaration/. */
  href: string;
  /** The schema with every fyi.opensocial name shown as org.atmosphericgroups. */
  doc: LexiconDoc;
  /** The schema exactly as published. */
  published: LexiconDoc;
  /** The main def's type, or "defs" for a schema of shared definitions. */
  kind: string;
  description?: string;
  /** Where it was fetched from, from lexicons.json. */
  resolution?: { uri: string; cid: string };
  /** A draft's file in the proposal's repository, at the commit the site shows. */
  source?: string;
  /** Listed in lexicons.json, rather than pulled in because another schema refers to it. */
  listed: boolean;
}

const ROOT = process.cwd();
const DIR = join(ROOT, "lexicons");

// URLs use hyphens, not dots, as atproto.com and docs.bsky.app do. A dot in
// the last path segment reads as a file extension to Next's dev server and to
// some static hosts.
export function lexiconHref(id: string): string {
  return `/reference/lexicons/${id.replaceAll(".", "-")}/`;
}

const PUBLISHED_NAME = /fyi\.opensocial\.([A-Za-z0-9]+)/g;

// fyi.opensocial.role -> org.atmosphericgroups.role, anywhere in a string, except
// for the host's extensions.
function renameIn(text: string): string {
  return text.replace(PUBLISHED_NAME, (whole, name: string) =>
    HOST_EXTENSIONS.has(name) ? whole : STANDARD_PREFIX + name,
  );
}

export function toDisplayId(nsid: string): string {
  return renameIn(nsid);
}

/** Whether a schema is one of the host's extensions rather than the standard. */
export function isExtension(lexicon: Lexicon): boolean {
  return lexicon.id.startsWith(PUBLISHED_PREFIX);
}

function rename<T>(value: T): T {
  if (typeof value === "string") return renameIn(value) as T;
  if (Array.isArray(value)) return value.map(rename) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rename(v)])) as T;
  }
  return value;
}

function jsonFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return jsonFiles(path);
    return entry.name.endsWith(".json") ? [path] : [];
  });
}

/**
 * Every schema in a folder laid out by NSID (com/atproto/repo/strongRef.json),
 * with the path it was read from relative to the folder. Stops the build if a
 * file holds a schema other than the one its path names.
 */
export function readSchemas(dir: string): { path: string; doc: LexiconDoc }[] {
  return jsonFiles(dir).map((file) => {
    const doc: LexiconDoc = JSON.parse(readFileSync(file, "utf8"));
    const path = relative(dir, file).split(sep).join("/");
    const expected = path.replace(/\.json$/, "").replaceAll("/", ".");
    if (doc.id !== expected) {
      throw new Error(`${file} holds ${doc.id}, expected ${expected}`);
    }
    return { path, doc };
  });
}

/** A schema's main def's type, or "defs" for a schema of shared definitions. */
export function kindOf(doc: LexiconDoc): string {
  return doc.defs.main?.type ?? "defs";
}

interface Manifest {
  lexicons: string[];
  resolutions: Record<string, { uri: string; cid: string }>;
}

let cache: Map<string, Lexicon> | undefined;

function load(): Map<string, Lexicon> {
  if (cache) return cache;
  const manifest: Manifest = JSON.parse(readFileSync(join(ROOT, "lexicons.json"), "utf8"));
  const listed = new Set(manifest.lexicons);
  const byId = new Map<string, Lexicon>();

  for (const { doc: published } of readSchemas(DIR)) {
    const main = published.defs.main;
    const id = toDisplayId(published.id);
    const lexicon: Lexicon = {
      set: "published",
      publishedId: published.id,
      id,
      href: lexiconHref(id),
      doc: rename(published),
      published,
      kind: kindOf(published),
      description: rename(main?.description ?? published.description),
      resolution: manifest.resolutions[published.id],
      listed: listed.has(published.id),
    };
    byId.set(lexicon.id, lexicon);
  }

  cache = new Map([...byId].sort(([a], [b]) => a.localeCompare(b)));
  return cache;
}

export function allLexicons(): Lexicon[] {
  return [...load().values()];
}

export function getLexicon(id: string): Lexicon | undefined {
  return load().get(id);
}

export function getLexiconBySlug(slug: string): Lexicon | undefined {
  return allLexicons().find((l) => l.href === lexiconHref(slug));
}

export function slugOf(lexicon: Lexicon): string {
  return lexicon.id.replaceAll(".", "-");
}

/** The schema on the network published under this NSID, by its published name. */
export function getPublished(publishedId: string): Lexicon | undefined {
  return getLexicon(toDisplayId(publishedId));
}

/** Link target for a ref like "org.atmosphericgroups.defs#roleRef", or null if that schema isn't installed. */
export function refHref(ref: string, fromId: string): string | null {
  return refIn(ref, fromId, (id) => getLexicon(id)?.href);
}

/**
 * A ref's link target, given how to find a schema's page by NSID: an anchor
 * on this page for one of its own defs, a page and anchor for another
 * schema's, or null if there's no page for it.
 */
export function refIn(
  ref: string,
  fromId: string,
  pageOf: (id: string) => string | undefined,
): string | null {
  const [nsid, def] = ref.split("#");
  const target = nsid || fromId;
  const anchor = def && def !== "main" ? `#${def}` : "";
  if (target === fromId) return anchor || "#main";
  const page = pageOf(target);
  return page ? `${page}${anchor}` : null;
}
