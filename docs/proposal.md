# The proposal

The site shows the proposal for Atmosphere Groups at `/spec/`, and each of its draft
lexicons on a page of its own under `/spec/lexicons/`. The site calls it the spec, at Dame's
ask (2026-11-24), while its own text still calls itself a proposal. It was at `/proposal/`
until then, and the old addresses send people on (`src/app/proposal/`). With the docs off
the site for the launch (see [hosting.md](hosting.md)), the spec and its lexicons are the
place to read what the standard is, so the running head lists Spec first. The published
lexicons sit in the spec's frame too, after its own. The landing page's Get started lists
the drafts' records and methods by name, each a link to its page, from the same copy
(`draftNames` in `src/lib/proposal.ts`), so an update to the copy reaches it too.

The proposal is written on tangled, at
[tangled.org/atmospheregroups.org/spec](https://tangled.org/atmospheregroups.org/spec). It
was at tangled.org/opensocial.group/proposal, under the standard's earlier name, until it
moved in November 2026, and the old address is gone. The copy here is from before the move. Its history has commits by Daniel Holmgren (as `dholms`)
and Bryan Newbold. The site credits them by name (`AUTHORS` in `src/lib/proposal.ts`).

## The copy

`proposal/` holds a copy of the parts the site shows: `README.md`, `proposal.md` and
`lexicons/`, exactly as they are in the proposal's repository at one commit.
`proposal/source.json` says which commit and when it was made. Builds read the copy and
never touch the network, as with the published lexicons (`docs/lexicons.md`).

```sh
pnpm proposal update          # the latest commit on the proposal's main branch
pnpm proposal update <rev>    # a branch, tag or commit
```

`scripts/proposal.mjs` clones the repository into a temporary folder, replaces `proposal/`
with the new copy and lists the names in its history, to check against `AUTHORS`. Don't edit
anything in `proposal/` by hand. Commit it whole, then run `pnpm build`, which stops if the
new copy has a link the site can't place (below).

## What the site does to it

The words are the proposal's own, and so are its names (`group.opensocial.*`) and its
headings. `src/lib/proposal.ts` does the rest, and its opening comment is the full list:

- The README and `proposal.md` become one page. The README's title and its last section,
  "Read the proposal", which only points to `proposal.md` and the lexicons, are left out, and
  so are `proposal.md`'s title and its sentence pointing back to the README.
  `proposal.md`'s opening paragraphs go under a heading of the site's, "The model", taken
  from their first sentence. The README's first paragraph is the page's lede, under the
  title, and the page's own facts (where the copy is from, which commit, who it's by, the
  names) follow it.
- The sections are numbered from 1, the parts of a section 13.1 and so on, as a spec numbers
  them. The numbers come from the order of the headings, in the stylesheet
  (`prose.module.css`, under `data-sections`), On this page and the lexicon pages alike.
- Links between the proposal's files go to the same place on this site. A link to an anchor
  its headings no longer make goes to where the heading is now (`MOVED`), and a link to any
  other file in its repository goes to that file on tangled at the same commit. A link to an
  anchor that's nowhere stops the build.
- A lexicon's name in code links to its page: a full name anywhere, and a short one
  (`profile`) in the tables, the way the docs' tables link theirs.

Each draft's page is made by the same component as the published schemas'
(`src/components/LexiconDoc.tsx`). It says which of the proposal's sections name it, links
to its file on tangled, and links to the reference host's schema of the same name, if there
is one. The published schema's page links back the same way. The drafts are listed by kind,
in the order of the proposal's tables at its end.

`/llms.txt` and `/llms-full.txt` lead with the proposal, numbered as the page numbers it and
with its links written out in full. `/llms-full.txt` adds the drafts after the published
schemas.

## Open questions

- **Upstream has moved on.** The copy is at `81f0e6f` (2026-11-22). By 2026-11-30 the
  repository on tangled had ten more commits on main, up to `0885261` (2026-11-27). Among
  them: `proposal.md` became `spec.md`, the drafts moved from `group.opensocial.*` to
  `org.atgrp.*` (not the `org.atmospheregroups.*` the site shows), the README is titled
  "Atmosphere Groups", and there are license files (MIT and CC BY 4.0). `pnpm proposal update`
  with no commit stops for now, because it looks for `proposal.md`. Taking the new version
  means changing the script and `src/lib/proposal.ts`, and settling the name in
  `docs/lexicons.md`.
- **Permission.** The proposal's repository has no license file. Showing a copy here, with
  credit and a link to the source, seems in the spirit of a proposal written in public, but
  nobody has asked its authors yet.
- **The docs are behind it.** The docs were last checked against the proposal on
  2026-11-13 (`DOCS_CHECKED` in `src/content/docs.ts`). On 2026-11-19 the proposal moved each
  space's access into a space policy (`group.opensocial.policy`), dropping the `access`,
  `permissions` and `configure` records and the `createSpace` and `deleteSpace` methods; split
  its permission sets into tiers (`authManageProfile`, `authModerate`, `authManageGroup`,
  `authParticipate`); and renamed the moderation methods (`listModSubjects`,
  `getModSubjectHistory`, `resolveModSubject`). The docs and the published schemas still
  describe the earlier model.
- **Names.** The proposal's pages show its drafts as `group.opensocial.*`, as written, and
  the docs show the published schemas as `org.atmospheregroups.*`. Which set is the standard,
  and under which name, is the question in `docs/lexicons.md`.
- **A stale link upstream.** Since 2026-11-22 the proposal links to
  `#writing-as-the-group-did`, a heading it renamed "Writing as the Group Account". `MOVED`
  covers it here. Worth telling the authors.
