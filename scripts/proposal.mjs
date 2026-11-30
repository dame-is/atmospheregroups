#!/usr/bin/env node
// Copy the spec for Atmosphere Groups from its repository on tangled into
// proposal/, where the site reads it: the README, spec.md and the draft
// lexicons. proposal/source.json says which commit the copy is of. Builds read
// the copy and never touch the network (docs/proposal.md).
//
//   pnpm proposal update          the latest commit on the spec's main branch
//   pnpm proposal update <rev>    a branch, tag or commit
//   pnpm proposal check           whether main has moved on since the copy
//
// The repository is cloned whole into a temporary folder, since tangled serves
// it over plain git and it's small. Nothing in proposal/ is edited by hand: the
// site joins the two Markdown files and fixes their links as it builds
// (src/lib/proposal.ts), and stops if a link has nowhere to go.
//
// `check` exits 0 when the copy is of main's latest commit, 1 when main has
// moved on, and 2 when it can't tell (tangled unreachable, say). What it
// prints when behind is Markdown, so the daily check
// (.github/workflows/spec-check.yml) can put it in an issue as it is.

import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// It was at tangled.org/opensocial.group/proposal until it moved here, in
// November 2026.
const REPO = "https://tangled.org/atmospheregroups.org/spec";
const BRANCH = "main";
const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "proposal");

// What the site shows, as paths in the spec's repository. spec.md was
// proposal.md until 2026-11-25.
const FILES = ["README.md", "spec.md"];
const LEXICONS = "lexicons";

const git = (dir, ...args) =>
  execFileSync("git", ["-C", dir, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

// Clone quietly: tangled answers with a redirect to its knot, which git
// reports on stderr every time.
function clone(into, ...flags) {
  execFileSync("git", ["clone", "--quiet", ...flags, REPO, into], {
    stdio: ["ignore", "ignore", "pipe"],
  });
}

function update(rev) {
  const work = mkdtempSync(join(tmpdir(), "proposal-"));
  try {
    clone(work);
    if (rev) git(work, "checkout", "--quiet", rev);

    for (const file of [...FILES, LEXICONS]) {
      if (!existsSync(join(work, file))) {
        throw new Error(`${file} isn't in the spec's repository any more`);
      }
    }

    const commit = git(work, "rev-parse", "HEAD");
    // The author's date, which is the one `git log` shows and tangled lists.
    const date = git(work, "log", "-1", "--format=%aI");

    // Replace the copy whole, so a file the spec drops goes from here too.
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });
    for (const file of FILES) cpSync(join(work, file), join(OUT, file));
    cpSync(join(work, LEXICONS), join(OUT, LEXICONS), { recursive: true });

    const source = { repo: REPO, commit, date };
    writeFileSync(join(OUT, "source.json"), `${JSON.stringify(source, null, 2)}\n`);

    // The site credits the people in the spec's history by name
    // (AUTHORS in src/lib/proposal.ts). Git only knows them by what they
    // commit as, so say who's there and leave the matching to a person.
    const names = [...new Set(git(work, "log", "--format=%an").split("\n"))];
    console.log(`Copied ${REPO} at ${commit.slice(0, 7)} (${date}) into proposal/`);
    console.log(`Commits by: ${names.join(", ")}. Check AUTHORS in src/lib/proposal.ts.`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

// 2026-11-27T12:22:47-06:00 -> 27 November 2026, the day where the author was.
function day(iso) {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const commitLink = (hash) => `[\`${hash.slice(0, 7)}\`](${REPO}/commit/${hash})`;

// A commit's subject in a code span, so nothing in it turns into a mention or
// a link when the report lands in an issue.
const quoted = (text) => `\`${text.replaceAll("`", "'")}\``;

function check() {
  const copy = JSON.parse(readFileSync(join(OUT, "source.json"), "utf8"));
  const heads = execFileSync("git", ["ls-remote", REPO, `refs/heads/${BRANCH}`], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const head = heads.split(/\s/)[0];
  if (!head) throw new Error(`${REPO} has no ${BRANCH} branch`);

  if (head === copy.commit) {
    console.log(
      `The site's copy of the spec is up to date: ${copy.commit.slice(0, 7)}, the latest commit on ${BRANCH} at ${REPO}.`,
    );
    return 0;
  }

  const work = mkdtempSync(join(tmpdir(), "proposal-check-"));
  try {
    clone(work, "--bare");
    const headDate = git(work, "log", "-1", "--format=%aI", head);
    const lines = [
      "The site's copy of the spec is behind its repository on tangled.",
      "",
      `- The copy: ${commitLink(copy.commit)}, ${day(copy.date)}`,
      `- ${BRANCH} on tangled: ${commitLink(head)}, ${day(headDate)}`,
      "",
    ];

    let known = true;
    try {
      git(work, "merge-base", "--is-ancestor", copy.commit, head);
    } catch {
      known = false;
    }

    if (known) {
      const log = git(work, "log", "--format=%H%x09%aI%x09%an%x09%s", `${copy.commit}..${head}`)
        .split("\n")
        .filter(Boolean)
        .map((line) => line.split("\t"));
      lines.push(
        `${log.length === 1 ? "One commit has" : `${log.length} commits have`} landed since the copy:`,
        "",
        ...log.map(
          ([hash, date, author, subject]) =>
            `- ${commitLink(hash)} ${quoted(subject)}, ${author}, ${day(date)}`,
        ),
      );
    } else {
      lines.push(
        `The copy's commit isn't in the history of ${BRANCH} any more, so the branch was rewritten. Compare the two by hand.`,
      );
    }

    lines.push(
      "",
      "To take them in, run `pnpm proposal update`, then `pnpm build`, which stops if the new copy has a link the site can't place. `docs/proposal.md` says what else to check.",
    );
    console.log(lines.join("\n"));
    return 1;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const [command, rev] = process.argv.slice(2);
try {
  if (command === "update") {
    update(rev);
  } else if (command === "check" && !rev) {
    process.exitCode = check();
  } else {
    console.error("Usage: pnpm proposal update [rev] | pnpm proposal check");
    process.exitCode = 2;
  }
} catch (err) {
  console.error(err.stderr?.toString().trim() || err.message);
  process.exitCode = 2;
}
