# Working on the Atmosphere Groups site

The site for Atmosphere Groups, a proposed standard for groups on atproto, at
atmospheregroups.org. It was called Open Social, at opensocial.group, until 2026-11-17,
and Atmospheric Groups, at atmosphericgroups.org, until 2026-11-24.
Dame (dame-is) owns it and sets the design, layout and content. The README covers the
stack and commands.

## What the site is

The home of the Atmosphere Groups standard, at the base domain of its lexicons, modeled on
standard.site. It documents the standard. It isn't an app or a host, so any one host,
including the reference host at opensocial.fyi, shows up as one implementation among
others, not as the standard. Three parts: the standard (spec, lexicons, how to build),
the pitch (a landing page and pages for specific audiences, which are kept back from the
launch for now), and a curated directory of projects that use it. The docs, the "how to
build" part, are kept back from the launch too, so the site points people at the spec and
its lexicons (`DOCS_SHOWN` in `src/content/docs.ts`, and `docs/hosting.md`). Background:
https://discourse.atmosphere.community/t/website-for-opensocial-group/1308

## Rules

- **This repo is public.** Don't commit anything taken from private repos, such as the
  open-communities-prototype or Dame's lab repo: no file paths, code, commit hashes or
  quotes from them. Facts that are public (the live docs.opensocial.fyi, lexicons on the
  network, the proposal on tangled) are fine.
- **Static only.** The site builds with `output: "export"` so it can move from Vercel to
  Cloudflare or any static host. Don't add middleware, server actions, ISR, request-time
  route handlers, or the Next image optimizer. Route handlers and metadata routes need
  `export const dynamic = "force-static"`. If something seems to need a server, stop and
  ask; see `docs/hosting.md`.
- **Design direction (Dame's).** Professional, sleek and memorable, and evocative of what
  the standard is for: setting groups free from the walled gardens of big platforms. Open
  sky above, green field below, bright and open. The landing page tells the same story as
  the atmosphere.online tour: a group stuck indoors in someone else's app, then out under
  open sky. Liftoff (`src/components/directions/liftoff/`) is the landing page, and the rest
  of the site carries its look: paper and ink, sky and field as flat colors, signal mustard,
  the visible grid, Roboto Flex. Day is paper; night turns the paper to the night sky.
  Colors and type are tokens in `src/app/site.css` (`src/app/globals.css` holds the older
  pages' tokens, kept for the directions and the first pass). Don't copy design, styles or
  components from atproto.com, bsky.network or the old docs.opensocial.fyi.
- **Type that doesn't read as machine-made.** One typeface for a design, in sentence case.
  No all-caps labels, no small eyebrow labels over headings, and no second monospace face
  for numbers and notes. Monospace is for code only, as in the docs and the lexicon
  reference.
- **Less motion.** A reader asks for it with their browser's setting, and `<html>` carries it
  as `data-motion` (`src/lib/motion.ts`). There's no switch for it on the site for now.
  Write motion against that mark, not the `prefers-reduced-motion` media query:
  `:where(:root[data-motion="reduce"])` for what changes when still, and
  `:where(:root:not([data-motion="reduce"]))` for motion that only plays otherwise. In scripts
  use `prefersReducedMotion()`, or `useReducedMotion()` for something set up once, so a
  change while the page is open reaches it. The directions and the first pass still use the
  media query.
- **Content lives in data files.** The audience pages read `src/content/audiences.ts`, and
  the landing page's words, its Get started among them, are in
  `src/components/directions/liftoff/copy.ts` and the Breakout and Orbit files it borrows
  from, and its two parts for the ways in borrow from the organizers' and makers' pages in
  `audiences.ts`;
  the directory reads `src/content/projects.ts`, which the team (later the stewards)
  curates, and so do the landing page, the foot and the lexicon pages.
  Don't add projects on your own; the examples in `src/content/groups.ts` are made up. A
  project's `uses` (which schemas it reads, writes, calls or serves) are claims about a real
  project, so take them only from something public, like the docs or the project itself. The
  agent quick start's prompts are in `src/content/prompts.ts`; they're public copy too, and
  every link in them is a page on the site. The apps on the organizers' page, which the
  landing page shows too, are made up, in `src/content/demo-apps.ts`; their names are
  placeholders until someone checks them against real apps. The cloud maker's words and
  ready-made palettes (`/cloud/`, an unlinked page) are in `src/content/cloud-maker.ts`.
- **The spec comes from tangled.** The site shows the proposal there, which it calls the
  spec, and its draft lexicons under `/spec/`, from a copy in `proposal/`. On the site it's
  the spec, not the proposal, except in the proposal's own words. Don't edit the copy by hand; use
  `pnpm proposal update`. It's someone else's document, so its words, names and headings
  stay as written, and what the site does to it is listed in `src/lib/proposal.ts`. See
  `docs/proposal.md`.
- **Lexicons come from the network.** Don't edit `lexicons/` or `lexicons.json` by hand.
  Use `pnpm lexicons add <nsid>` or `pnpm lexicons update`. Show them as
  `org.atmospheregroups.*`; they're published as `fyi.opensocial.*`, and the proposal's
  drafts still say `group.opensocial.*`. See `docs/lexicons.md`.
- **The name.** The site's name, domain and lexicon prefix are each set once, in
  `src/lib/site.ts`, because none of them is final. Read them from there rather than
  spelling them out in components. The old name stays where it belongs to someone else:
  the reference host at opensocial.fyi, its `fyi.opensocial.*` schemas, Chad's docs at
  docs.opensocial.fyi, and the proposal on tangled under `opensocial.group`.
- **Writing on the site.** Public copy must not read as AI-written: no em dashes, no stock
  phrases, no hype words, plain sentences that end on something concrete. Anything you
  write is a draft for Dame to rewrite, so mark it as one. Check claims against the
  current spec before reusing old text, and credit Chad Miller for content from
  docs.opensocial.fyi.
- **Before committing:** `pnpm check`, `pnpm typecheck` and `pnpm build` all pass.

## Where things are written down

- `docs/hosting.md`: how it deploys, environment variables, moving hosts
- `docs/lexicons.md`: the lexicon pipeline and open questions about the schemas
- `docs/proposal.md`: how the proposal is copied and shown, and open questions about it
- `docs/inspiration/`: things other projects did that we may borrow from, with notes on
  what fits and what doesn't
- `docs/building-with-agents.md`: open questions for a path that helps people build with
  groups using an AI agent, to answer when we start on it

A change that alters what one of those says updates it in the same change.

The build brief, the site plan and the content inventory (what to keep, rewrite or drop
from the old site) are in Dame's private lab repo, `dame-is/atmospheric-groups-lab`,
under `project/`. They cite private material, which is why they aren't here.

Notes on names and domains are kept in the lab repo too: what has been explored, what was
taken, and what Dame thought of each round. Don't brainstorm names or check domains from
this repo without them. Ask Dame to attach the lab repo to the session first, and write
any new round there, not here.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
