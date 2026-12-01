# The spec

The site shows the spec for Atmosphere Groups at `/spec/`, and each of its lexicons on a page
of its own under `/spec/lexicons/`. It was at `/proposal/` until 2026-11-24, when the site
started calling it the spec, and the old addresses send people on (`src/app/proposal/`). Its
own text called itself a proposal until 2026-11-25, which is why the code, the copy's folder
and this file still say proposal. With the docs off the site for the launch (see
[hosting.md](hosting.md)), the spec and its lexicons are the place to read what the standard
is, so the running head lists Spec first. The published lexicons sit in the spec's frame too,
after its own. The landing page's Get started lists the spec's records and methods by name,
each a link to its page, from the same copy (`draftNames` in `src/lib/proposal.ts`), so an
update to the copy reaches it too.

The spec is written on tangled, at
[tangled.org/atmospheregroups.org/spec](https://tangled.org/atmospheregroups.org/spec). It was
at tangled.org/opensocial.group/proposal, under the standard's earlier name, until it moved
in November 2026, and the old address is gone. The text (its README and `spec.md`) is
licensed CC BY 4.0 and its lexicons MIT, so the spec's page and each of its lexicon pages say
so, with a credit (the spec on tangled and the commit the copy is of) and a note of what the
site changes. The credit doesn't name the people in the spec's history: it did until
2026-11-30, when they asked to be left off, which CC BY 4.0 allows (section 3(a)(3)). Don't
add names back without asking them.

## The copy

`proposal/` holds a copy of the parts the site shows: `README.md`, `spec.md` and
`lexicons/`, exactly as they are in the spec's repository at one commit.
`proposal/source.json` says which commit and when it was made. Builds read the copy and never
touch the network, as with the published lexicons (`docs/lexicons.md`).

```sh
pnpm proposal update          # the latest commit on the spec's main branch
pnpm proposal update <rev>    # a branch, tag or commit
pnpm proposal check           # whether main has moved on since the copy
```

`scripts/proposal.mjs` clones the repository into a temporary folder and replaces `proposal/`
with the new copy. Don't edit anything in `proposal/` by hand. Commit it whole, then run
`pnpm build`, which stops if the new copy has a link the site can't place (below). Since lex.atgrp.org publishes the spec's
lexicons, update the published ones too (`pnpm lexicons update`, `docs/lexicons.md`), so the
two sets match where they should; each lexicon page says whether they do.

## Knowing when the copy is behind

`pnpm proposal check` compares `proposal/source.json` with the latest commit on the spec's
main branch. It exits 0 when they're the same, 1 when main has moved on, with the commits
since the copy listed in Markdown, and 2 when it can't tell, as when tangled can't be reached.
It never changes anything.

`.github/workflows/spec-check.yml` runs it once a day, when someone starts it by hand, and
when a change to `proposal/source.json` lands on main. It keeps one issue, "The site's copy of
the spec is behind tangled": opened when the copy falls behind, its list of commits kept
current while it stays behind, and closed with a comment once the copy catches up. A run that
can't reach tangled fails, which GitHub shows as a failed run rather than an issue. Two things
about GitHub's schedules: they only run from the default branch, and in a public repository
GitHub turns a schedule off after 60 days without activity in the repository, so it may need
turning back on in the Actions tab.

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
  (where the copy is from, which commit, who it's by, its lexicons, its license) follow it.
  The README's status note, which comes before that paragraph, opens the rest of the text,
  after the facts.
- The sections are numbered from 1, the parts of a section 13.1 and so on, as a spec numbers
  them. The numbers come from the order of the headings, in the stylesheet
  (`prose.module.css`, under `data-sections`), On this page and the lexicon pages alike.
- Links between the spec's files go to the same place on this site. A link to an anchor its
  headings no longer make goes to where the heading is now (`MOVED`, empty since the spec
  fixed its one stale link), and a link to any other file in its repository, such as its
  license files, goes to that file on tangled at the same commit. A link to an anchor that's
  nowhere stops the build.
- A lexicon's name in code links to its page: a full name anywhere, and a short one (`about`,
  `mod.submitReport`) in the tables, the way the docs' tables link theirs.

Each of the spec's lexicons has a page made by the same component as the published schemas'
(`src/components/LexiconDoc.tsx`). It says which of the spec's sections name it, links to its
file on tangled, links to the schema published under the same NSID and says whether the two
are the same, and links to the reference host's schema of the same short name, if there is
one. The published schemas' pages link back the same way. The spec's lexicons are listed by
kind, in the order of its tables at the end. The code still calls them drafts, from before
anything was published under their names.

`/llms.txt` and `/llms-full.txt` lead with the spec, numbered as the page numbers it and with
its links written out in full. `/llms-full.txt` adds the spec's lexicons after the published
schemas.

## Open questions

- **The docs are behind it.** The docs were last checked against the spec on 2026-11-13
  (`DOCS_CHECKED` in `src/content/docs.ts`), and they describe the reference host's
  `fyi.opensocial.*` schemas, not `org.atgrp.*`. Since then the spec moved each space's
  access into a space policy (`org.atgrp.policy`), dropping the `access`, `permissions` and
  `configure` records and the `createSpace` and `deleteSpace` methods; split its permission
  sets into tiers (`authManageBasic`, `authManageMembers`, `authModerate`, `authManageAdmin`,
  `authParticipate`); renamed `profile` to `about`; added `config`; and moved moderation
  under `org.atgrp.mod.*`, with appeals and a member's own history. The docs are off the
  launch, so they can wait for a rewrite against the spec.
- **Two pages for each lexicon.** The spec's copy of each lexicon and the one published under
  its NSID are the same today, so `/spec/lexicons/org-atgrp-about/` and
  `/reference/lexicons/org-atgrp-about/` show the same schema. Whether to fold them into one
  page is a question for Dame.
- **Old addresses of the spec's lexicons.** Their pages were at
  `/spec/lexicons/group-opensocial-*/` until 2026-11-30, and those addresses now 404. The site
  hadn't launched, so nothing sends them on.
