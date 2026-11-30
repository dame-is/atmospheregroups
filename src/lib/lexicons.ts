// Loads the lexicon schemas in lexicons/ (fetched by `pnpm lexicons`, pinned
// in lexicons.json) for the reference pages. Runs at build time only.
//
// Every schema is shown under the name it's published as. Two sets matter
// here: the standard's own, org.atgrp.*, which lex.atgrp.org publishes, and
// the reference host's, fyi.opensocial.*, which opensocial.fyi publishes and
// which follow an earlier draft of the spec. Among the host's, some are
// extensions beyond the spec that apps use today (HOST_EXTENSIONS). The rest
// come from other namespaces because these refer to them. Until 2026-11-30,
// before anything was published under the standard's name, the site showed
// the host's schemas renamed as org.atmospheregroups.* (docs/lexicons.md).
//
// The spec's own copies of its lexicons are a second set, with pages of their
// own under /spec/lexicons/ (src/lib/proposal.ts). They're read with
// readSchemas below and take the same shape, with `set` telling the two
// apart.

import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { STANDARD_PREFIX, site } from "./site";

// The reference host's schemas.
export const HOST_PREFIX = "fyi.opensocial.";
// The standard's, set with the site's name and domain.
export { STANDARD_PREFIX };

// What the reference host serves beyond the spec that apps need today
// (/docs/reference/extensions/), by their names after HOST_PREFIX.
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
  /** The schemas on the network, or the spec's copies (src/lib/proposal.ts). */
  set: "published" | "proposal";
  /** Its NSID, e.g. org.atgrp.declaration. */
  id: string;
  /** The page's URL, e.g. /reference/lexicons/org-atgrp-declaration/. */
  href: string;
  /** The schema, exactly as published or as it is in the spec's repository. */
  doc: LexiconDoc;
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

/** Whether a schema is the standard's own, as published. */
export function isStandard(lexicon: Lexicon): boolean {
  return lexicon.id.startsWith(STANDARD_PREFIX);
}

/** Whether a schema is the reference host's, extension or not. */
export function isHost(lexicon: Lexicon): boolean {
  return lexicon.id.startsWith(HOST_PREFIX);
}

/** Whether a schema is one of the host's extensions beyond the spec. */
export function isExtension(lexicon: Lexicon): boolean {
  return isHost(lexicon) && HOST_EXTENSIONS.has(lexicon.id.slice(HOST_PREFIX.length));
}

// What kind of thing a schema is, in words, by its main def's type.
export const KIND: Record<string, string> = {
  record: "A record",
  space: "A space type",
  query: "A method (query)",
  procedure: "A method (procedure)",
  subscription: "A subscription",
  "permission-set": "A permission set",
  defs: "Shared definitions",
};

// The same as the start of a sentence, which needs a word for every kind.
const KIND_IN_A_SENTENCE: Record<string, string> = {
  ...KIND,
  object: "An object",
  token: "A token",
};

/**
 * What a schema is and whose, in a few words: "A record in the spec". Its
 * share picture says it (src/lib/share/cards.ts), and its description for
 * search results and link previews opens with it, as a sentence. A draft
 * for Dame.
 */
export function whatItIs(lexicon: Lexicon): { short: string; sentence: string } {
  const kind = KIND_IN_A_SENTENCE[lexicon.kind] ?? "A schema";
  if (lexicon.set === "proposal") {
    return { short: `${kind} in the spec`, sentence: `${kind} in the spec for ${site.name}.` };
  }
  if (isStandard(lexicon)) {
    return {
      short: `${kind} in the standard`,
      sentence: `${kind} in the ${site.name} standard, as published on the network.`,
    };
  }
  if (isExtension(lexicon)) {
    return {
      short: `${kind} on the reference host`,
      sentence: `${kind} the reference host at opensocial.fyi serves beyond the spec.`,
    };
  }
  if (isHost(lexicon)) {
    return {
      short: `${kind} on the reference host`,
      sentence: `${kind} the reference host at opensocial.fyi publishes.`,
    };
  }
  return {
    short: `${kind} from another namespace`,
    sentence: `${kind} from another namespace, which the schemas here refer to.`,
  };
}

/**
 * A schema's page, in a sentence or two, for search results and link
 * previews: what it is and whose, then the schema's own description. The
 * first part tells the spec's copy of a schema from the published one, which
 * share a name and a description, and stands alone for a schema that has no
 * description.
 */
export function describe(lexicon: Lexicon): string {
  const what = whatItIs(lexicon).sentence;
  return lexicon.description ? `${what} ${opening(lexicon.description, 240)}` : what;
}

/**
 * The opening of a text that may run long, as some schemas' descriptions do:
 * its first sentence, and as many of the next as keep it within `most`
 * characters. Never part of a sentence.
 */
export function opening(text: string, most: number): string {
  const sentences = text.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g)?.map((s) => s.trim()) ?? [text];
  let kept = sentences[0];
  for (const next of sentences.slice(1)) {
    if (kept.length + 1 + next.length > most) break;
    kept = `${kept} ${next}`;
  }
  return kept;
}

// A value with its objects' keys in order, so two schemas compare by what
// they say rather than how their files are laid out.
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, sorted(v)]),
    );
  }
  return value;
}

/** Whether two schemas say the same thing, whatever the order of their keys. */
export function sameSchema(a: LexiconDoc, b: LexiconDoc): boolean {
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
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

  for (const { doc } of readSchemas(DIR)) {
    const lexicon: Lexicon = {
      set: "published",
      id: doc.id,
      href: lexiconHref(doc.id),
      doc,
      kind: kindOf(doc),
      description: doc.defs.main?.description ?? doc.description,
      resolution: manifest.resolutions[doc.id],
      listed: listed.has(doc.id),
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

/** Link target for a ref like "org.atgrp.defs#roleRef", or null if that schema isn't installed. */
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
