# The spec

The site shows the spec for Atmosphere Groups at `/spec/`, and each of its lexicons on a page
of its own under `/spec/lexicons/`. The code, the copy's folder and this file's name say
proposal, an earlier name for the spec. `/proposal/` and `/proposal/lexicons/` send old links
on to `/spec/` and `/spec/lexicons/` (`src/app/proposal/`, and `docs/hosting.md`).

With the docs out of the production build ([hosting.md](hosting.md)), the spec and its
lexicons are the place to read what the standard is, so the running head lists Spec first
(`MAIN_LINKS` in `src/lib/nav.ts`). The published lexicons sit in the spec's frame too, after
its own. The landing page's Get started lists the spec's records and methods by name, each a
link to its page, from the same copy (`draftNames` in `src/lib/proposal.ts`), so an update to
the copy reaches it too.

The spec is written on tangled, at
[tangled.org/atmospheregroups.org/spec](https://tangled.org/atmospheregroups.org/spec). Its
text (its README and `spec.md`) is licensed CC BY 4.0 and its lexicons MIT, so the spec's page
and each of its lexicon pages say so, with a credit (the spec on tangled and the commit the
copy is of) and a note of what the site changes (`Foot` in
`src/components/proposal/ProposalFrame.tsx`). The credit doesn't name the people in the spec's
history, who asked to be left off, which CC BY 4.0 allows (section 3(a)(3)). Don't add names
without asking them.

## The copy

`proposal/` holds a copy of the parts the site shows: `README.md`, `spec.md` and
`lexicons/`, exactly as they are in the spec's repository at one commit.
`proposal/source.json` says which commit and when it was made. Builds read the copy and never
touch the network, as with the published lexicons (`docs/lexicons.md`).

```sh
pnpm sync                     # the spec at the head of main, and the published lexicons
pnpm sync <rev>               # the spec at a branch, tag or commit, and the published lexicons
pnpm proposal update [rev]    # the spec alone
pnpm proposal check           # whether main has moved on since the copy
```

`scripts/proposal.mjs` clones the repository into a temporary folder and replaces `proposal/`
with the new copy. Don't edit anything in `proposal/` by hand. Commit it whole, then run
`pnpm build`, which stops if the new copy has a link the site can't place (below) or if the
README no longer has its "Read the spec" section.

lex.atgrp.org publishes the spec's lexicons, so the two sets should match, and `pnpm sync`
takes in both at once. It runs `pnpm proposal update`, then `pnpm lexicons update`, then
`pnpm lexicons add` with the standard's prefix (`STANDARD_PREFIX`), which picks up schemas
published since the last fetch (`docs/lexicons.md`). It prints what changed in Markdown: the
spec's commits since the copy, the schemas that changed or are new, and whether the spec's
lexicons are the same as the ones published under their names, as each lexicon page also
says. A part it can't fetch is left as it was, and it exits 1. It won't start while
`proposal/`, `lexicons/` or `lexicons.json` has uncommitted changes, since it replaces them.
To see a branch of the spec on the site before it's merged on tangled, run
`pnpm sync <branch>` and `pnpm dev`.

`pnpm proposal check` compares `proposal/source.json` with the latest commit on the spec's
main branch. It exits 0 when they're the same, 1 when main has moved on, with the commits
since the copy listed in Markdown, and 2 when it can't tell, as when tangled can't be reached.
It never changes anything.

## Keeping it current

`.github/workflows/spec-sync.yml` runs `pnpm sync` once a day (13:23 UTC), when someone starts
it from the Actions tab (Spec sync, then Run workflow), and when a change to `proposal/` or the
lexicons lands on main. It always takes in the head of the spec's main branch. When something
changed, it runs `pnpm check`, `pnpm typecheck` and `pnpm build`, and opens a pull request from
the `spec-sync` branch with the sync's summary and whether the checks passed
(`scripts/sync-pr.sh`). Merging that pull request is the whole update.

- While the pull request is open, each run brings it up to date with whatever has landed
  since, and closes it if main gets the same changes another way.
- When the checks fail, the run fails and the pull request shows the end of the log. Fix it on
  the `spec-sync` branch. Once anyone other than the workflow commits there, the sync leaves
  the branch alone, and the first run after it merges takes in anything newer.
- A run that can't fetch part of it, as when tangled or a PDS can't be reached, fails and
  leaves the pull request as it was, so a network failure never takes changes out of it.
- Opening pull requests needs a repository setting: Settings, Actions, General, "Allow GitHub
  Actions to create and approve pull requests". Without it, the run pushes the branch and
  opens an issue, "The spec sync couldn't open its pull request", with a link to open it by
  hand. The issue closes itself once there's a pull request.

Two things about GitHub's schedules: they only run from the default branch, and in a public
repository GitHub turns a schedule off after 60 days without activity in the repository, so it
may need turning back on in the Actions tab.

## What the site does to it

The words are the spec's own, and so are its names (`org.atgrp.*`) and its headings.
`src/lib/proposal.ts` does the rest, and its opening comment is the full list:

- The README and `spec.md` become one page, with `spec.md` in place of the README's "Read the
  spec" section, which only points to it and the lexicons. So the README's Governance and
  License sections come after the spec's own. Left out are both titles, `spec.md`'s sentence
  pointing back to the README, and `spec.md`'s status note, which repeats the README's word
  for word (if the two ever differ, both show). `spec.md`'s opening paragraphs go under a
  heading of the site's, "The model", taken from their first sentence.
- The README's first paragraph is the page's lede, under the title, and the page's own facts
  follow it: where the copy is from, which commit and its date, its lexicons, its license, and
  a link to Start building. The README's status note, which comes before that paragraph,
  opens the rest of the text, after the facts (`src/components/proposal/ProposalText.tsx`).
- The sections are numbered from 1, the parts of a section 13.1 and so on, as a spec numbers
  them. The numbers come from the order of the headings, in the stylesheet
  (`prose.module.css`, under `data-sections`), On this page and the lexicon pages alike.
- Links between the spec's files go to the same place on this site. A link to an anchor its
  headings no longer make goes to where the heading is now (`MOVED`, empty at present), and a
  link to any other file in its repository, such as its license files, goes to that file on
  tangled at the same commit. A link to an anchor that's nowhere stops the build.
- A lexicon's name in code links to its page: a full name anywhere, and a short one (`about`,
  `mod.submitReport`) in the tables, the way the docs' tables link theirs.

Each of the spec's lexicons has a page made by the same component as the published schemas'
(`src/components/LexiconDoc.tsx`). It says which of the spec's sections name it, links to its
file on tangled, links to the schema published under the same NSID and says whether the two
are the same, and links to the reference host's schema of the same short name, if there is
one. The published schemas' pages link back the same way. The spec's lexicons are listed by
kind, in the order of its tables at the end. The code calls them drafts (`draftLexicons`,
`getDraft`).

`/llms.txt` and `/llms-full.txt` carry the spec in full after their opening and the list of
the site's Markdown pages, numbered as the page numbers it and with its links written out in
full (`proposalForAgents` in `src/lib/llms.ts`). `/llms-full.txt` adds the published schemas,
then the spec's lexicons.

## Open questions

- **The docs are behind it.** The docs were last checked against the spec on 2026-11-13
  (`DOCS_CHECKED` in `src/content/docs.ts`), and they describe the reference host's
  `fyi.opensocial.*` schemas, not `org.atgrp.*`. The current spec differs from what they
  describe: each space's access is in a space policy (`org.atgrp.policy`), with no `access`,
  `permissions` or `configure` records and no `createSpace` or `deleteSpace` methods; its
  permission sets come in tiers (`authManageBasic`, `authManageMembers`, `authModerate`,
  `authManageAdmin`, `authParticipate`); `profile` is `about`; it adds `config`; and
  moderation is under `org.atgrp.mod.*`, with appeals and a member's own history. The docs
  need a rewrite against the spec before they come back.
- **Two pages for each lexicon.** The spec's copy of each lexicon and the one published under
  its NSID are the same today, so `/spec/lexicons/org-atgrp-about/` and
  `/reference/lexicons/org-atgrp-about/` show the same schema. Whether to fold them into one
  page is open.
