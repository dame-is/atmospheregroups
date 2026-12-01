#!/usr/bin/env node
// `pnpm sync [rev]`: the spec from tangled and the published lexicons in one go, with what changed
// printed as Markdown for the pull request .github/workflows/spec-sync.yml opens. A part that can't
// be fetched is left as it was and the exit code is 1. See docs/proposal.md.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { commitLink, day, gitError, report, update } from "./proposal.mjs";

const ROOT = join(import.meta.dirname, "..");
const SYNCED = ["proposal", "lexicons", "lexicons.json"];

// Read from src/lib/site.ts the way scripts/badge.py reads the site's name, so it's set once.
const STANDARD = readFileSync(join(ROOT, "src", "lib", "site.ts"), "utf8").match(
  /STANDARD_PREFIX = "([^"]+)\."/,
)?.[1];
if (!STANDARD) throw new Error("No STANDARD_PREFIX in src/lib/site.ts");

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();

// Safe because main() refuses to start with uncommitted changes in these paths.
function restore(...paths) {
  git("checkout", "--", ...paths);
  git("clean", "-fdq", "--", ...paths);
}

const code = (names) => names.map((name) => `\`${name}\``).join(", ");

let failed = false;

function syncSpec(rev) {
  try {
    if (rev) {
      const { commit, date } = update(rev);
      return [
        `Copied at \`${rev}\` rather than the head of main: ${commitLink(commit)}, ${day(date)}.`,
      ];
    }
    const { copy, head, lines } = report();
    if (lines.length === 0) {
      return [`No change. The copy is at ${commitLink(copy.commit)}, the head of main.`];
    }
    // The head report() saw, so the commits it lists are exactly the ones taken in.
    update(head);
    return lines;
  } catch (err) {
    failed = true;
    restore("proposal");
    return ["Couldn't be fetched, so the copy is as it was.", "", "```text", gitError(err), "```"];
  }
}

// The lexicon script's log goes to stderr, so stdout carries only the summary.
function lexicons(...args) {
  const run = spawnSync(process.execPath, [join(ROOT, "scripts", "lexicons.mjs"), ...args], {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", 2, "pipe"],
  });
  process.stderr.write(run.stderr);
  if (run.status === 0) return null;
  return run.stderr.trim() || `scripts/lexicons.mjs ${args.join(" ")} exited with ${run.status}`;
}

const nsidOf = (path) =>
  path
    .replace(/^lexicons\//, "")
    .replace(/\.json$/, "")
    .replaceAll("/", ".");

function syncLexicons() {
  // `update` re-fetches what's pinned; adding the prefix picks up schemas the standard has
  // published since. The reference host's are only re-fetched: the site shows a chosen subset.
  const error = lexicons("update") ?? lexicons("add", `${STANDARD}.*`);
  if (error) {
    failed = true;
    restore("lexicons", "lexicons.json");
    return ["Couldn't all be fetched, so they're as they were.", "", "```text", error, "```"];
  }

  const changed = [];
  const added = [];
  for (const line of git("status", "--porcelain", "-uall", "--", "lexicons").split("\n")) {
    if (!line) continue;
    (line.startsWith("??") ? added : changed).push(nsidOf(line.slice(3)));
  }
  if (changed.length === 0 && added.length === 0) {
    return ["No change. Every pinned schema is as published."];
  }
  const lines = [];
  if (changed.length > 0) lines.push(`- Changed on the network: ${code(changed.sort())}`);
  if (added.length > 0)
    lines.push(`- Newly published under \`${STANDARD}\`: ${code(added.sort())}`);
  return lines;
}

function schemasIn(dir) {
  return readdirSync(dir, { recursive: true })
    .filter((path) => path.endsWith(".json"))
    .map((path) => JSON.parse(readFileSync(join(dir, path), "utf8")));
}

// Key order doesn't count, as in sameSchema in src/lib/lexicons.ts.
function sorted(value) {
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

function compareSets() {
  const drafts = schemasIn(join(ROOT, "proposal", "lexicons"));
  const draftIds = new Set(drafts.map((doc) => doc.id));
  const differ = [];
  const unpublished = [];
  for (const draft of drafts) {
    const file = `${join(ROOT, "lexicons", ...draft.id.split("."))}.json`;
    if (!existsSync(file)) {
      unpublished.push(draft.id);
    } else {
      const published = JSON.parse(readFileSync(file, "utf8"));
      if (JSON.stringify(sorted(draft)) !== JSON.stringify(sorted(published))) {
        differ.push(draft.id);
      }
    }
  }
  const extra = schemasIn(join(ROOT, "lexicons", ...STANDARD.split(".")))
    .map((doc) => doc.id)
    .filter((id) => !draftIds.has(id));

  if (differ.length + unpublished.length + extra.length === 0) {
    return [
      `All ${drafts.length} of the spec's lexicons are the same as the ones published under their names.`,
    ];
  }
  const lines = ["The spec's lexicons and the published ones don't match:", ""];
  if (differ.length > 0) lines.push(`- Different: ${code(differ.sort())}`);
  if (unpublished.length > 0)
    lines.push(`- In the spec, not published: ${code(unpublished.sort())}`);
  if (extra.length > 0) lines.push(`- Published, not in the spec: ${code(extra.sort())}`);
  return lines;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || args[0]?.startsWith("-")) {
    console.error("Usage: pnpm sync [the spec's branch, tag or commit]");
    return 2;
  }
  if (git("status", "--porcelain", "--", ...SYNCED)) {
    console.error(
      "proposal/, lexicons/ or lexicons.json has uncommitted changes. Commit or stash them first, since the sync replaces them.",
    );
    return 2;
  }

  const spec = syncSpec(args[0]);
  const lexiconLines = syncLexicons();
  console.log(
    [
      "### The spec",
      "",
      ...spec,
      "",
      "### The lexicons",
      "",
      ...lexiconLines,
      "",
      ...compareSets(),
    ].join("\n"),
  );

  if (git("status", "--porcelain", "--", ...SYNCED)) {
    console.error(
      "\nNext: pnpm check, pnpm typecheck and pnpm build, then commit proposal/, lexicons/ and lexicons.json.",
    );
  }
  return failed ? 1 : 0;
}

process.exitCode = main();
