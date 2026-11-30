#!/usr/bin/env node
// Copy the proposal for Atmosphere Groups from its repository on tangled into
// proposal/, where the site reads it: the README, proposal.md and the draft
// lexicons. proposal/source.json says which commit the copy is of. Builds read
// the copy and never touch the network (docs/proposal.md).
//
//   pnpm proposal update          the latest commit on the proposal's main branch
//   pnpm proposal update <rev>    a branch, tag or commit
//
// The repository is cloned whole into a temporary folder, since tangled serves
// it over plain git and it's small. Nothing in proposal/ is edited by hand: the
// site joins the two Markdown files and fixes their links as it builds
// (src/lib/proposal.ts), and stops if a link has nowhere to go.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// It was at tangled.org/opensocial.group/proposal until it moved here, in
// November 2026.
const REPO = "https://tangled.org/atmospheregroups.org/spec";
const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "proposal");

// What the site shows, as paths in the proposal's repository.
const FILES = ["README.md", "proposal.md"];
const LEXICONS = "lexicons";

const [command, rev] = process.argv.slice(2);
if (command !== "update") {
  console.error("Usage: pnpm proposal update [rev]");
  process.exit(1);
}

const git = (dir, ...args) =>
  execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" }).trim();

const work = mkdtempSync(join(tmpdir(), "proposal-"));
try {
  execFileSync("git", ["clone", "--quiet", REPO, work], { stdio: "inherit" });
  if (rev) git(work, "checkout", "--quiet", rev);

  for (const file of [...FILES, LEXICONS]) {
    if (!existsSync(join(work, file))) {
      throw new Error(`${file} isn't in the proposal's repository any more`);
    }
  }

  const commit = git(work, "rev-parse", "HEAD");
  // The author's date, which is the one `git log` shows and tangled lists.
  const date = git(work, "log", "-1", "--format=%aI");

  // Replace the copy whole, so a file the proposal drops goes from here too.
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  for (const file of FILES) cpSync(join(work, file), join(OUT, file));
  cpSync(join(work, LEXICONS), join(OUT, LEXICONS), { recursive: true });

  const source = { repo: REPO, commit, date };
  writeFileSync(join(OUT, "source.json"), `${JSON.stringify(source, null, 2)}\n`);

  // The site credits the people in the proposal's history by name
  // (AUTHORS in src/lib/proposal.ts). Git only knows them by what they
  // commit as, so say who's there and leave the matching to a person.
  const names = [...new Set(git(work, "log", "--format=%an").split("\n"))];
  console.log(`Copied ${REPO} at ${commit.slice(0, 7)} (${date}) into proposal/`);
  console.log(`Commits by: ${names.join(", ")}. Check AUTHORS in src/lib/proposal.ts.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
