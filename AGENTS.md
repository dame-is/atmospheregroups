# Working on the Atmosphere Groups site

The site for Atmosphere Groups, a proposed standard for groups on atproto, at
www.atmospheregroups.org. Open Social, the standard's earlier name, stays where it belongs
to others: the reference host at opensocial.fyi, its `fyi.opensocial.*` schemas, and Chad
Miller's docs at docs.opensocial.fyi. The maintainers set the design, layout and content.
The README covers the stack and commands, and `docs/site.md` and `docs/landing-page.md` say
how each part works.

## What the site is

The home of the Atmosphere Groups standard, modeled on standard.site. It documents the
standard. It isn't an app or a host, so any one host, including the reference host at
opensocial.fyi, shows up as one implementation among others, not as the standard. Three
parts: the standard (spec, lexicons, how to build), the pitch (a landing page), and a
curated directory of projects that use it. The docs, the "how to build" part, are left out
of the production build, so the site points people at the spec, its lexicons and Start
building (`/build/`) instead (`DOCS_SHOWN` in `src/content/docs.ts`, and
`docs/hosting.md`). Background, in the forum post by Bryan Newbold that started the site:
https://discourse.atmosphere.community/t/website-for-opensocial-group/1308

## Rules

- **This repo is public.** Don't commit anything taken from private material, such as
  private notes or other private repositories: no file paths, code, commit hashes or
  quotes from them. Facts that are public (the live docs.opensocial.fyi, lexicons on the
  network, the spec on tangled) are fine.
- **Static only.** The site builds with `output: "export"` so it can move from Vercel to
  Cloudflare or any static host. Don't add middleware, server actions, ISR, request-time
  route handlers, or the Next image optimizer. Route handlers and metadata routes need
  `export const dynamic = "force-static"`. If something seems to need a server, stop and
  ask; see `docs/hosting.md`.
- **Design direction.** Professional, sleek and memorable, and evocative of what the
  standard is for: setting groups free from the walled gardens of big platforms. Open sky
  above, green field below, bright and open. The landing page tells the same story as the
  atmosphere.online tour: a group stuck indoors in someone else's app, then out under open
  sky. Liftoff (`src/components/landing/`) is the landing page, and the rest of the site
  carries its look: paper and ink, sky and field as flat colors, signal mustard, the
  visible grid, Roboto Flex. Day is paper; night turns the paper to the night sky. Colors
  and type are tokens in `src/app/site.css` (`src/app/globals.css` holds the base rules
  every page shares and a few fallback tokens). Don't copy design, styles or components
  from atproto.com, bsky.network or the old docs.opensocial.fyi.
- **Type that doesn't read as machine-made.** One typeface for a design, in sentence case.
  No all-caps labels, no small eyebrow labels over headings, and no second monospace face
  for numbers and notes. Monospace is for code only, as in the docs and the lexicon
  reference.
- **Less motion.** A reader asks for it with their browser's setting, and `<html>` carries it
  as `data-motion` (`src/lib/motion.ts`). The site has no switch for it. Write motion
  against that mark, not the `prefers-reduced-motion` media query:
  `:where(:root[data-motion="reduce"])` for what changes when still, and
  `:where(:root:not([data-motion="reduce"]))` for motion that only plays otherwise. In scripts
  use `prefersReducedMotion()`, or `useReducedMotion()` for something set up once, so a
  change while the page is open reaches it.
- **Content lives in data files.** The landing page's words, its Get started among them,
  are in `src/components/landing/copy.ts`, and its made-up groups in `groups.ts` beside it.
  The directory reads `src/content/projects.ts`, which the maintainers curate, and so do the
  landing page and the lexicon pages. What the site's own pages are called and how they
  describe themselves (the spec, the lists of lexicons, the directory, Start building and
  the 404 page), in their tabs, in search results and in link previews, is in
  `src/content/pages.ts`; the share pictures read the same words (`docs/site.md`).
  Don't add projects on your own; the examples in `src/content/groups.ts` are made up. A
  project's `uses` (which schemas it reads, writes, calls or serves) are claims about a real
  project, so take them only from something public, like the docs or the project itself.
  Start building's words, which are also the prompt for AI agents, are in
  `src/content/build.ts`; they're public copy too, and every link in them is a page on the
  site, apart from atproto's own docs and the permissioned data proposal that the spec
  builds on, and the repository of group-host, an open source group host. The apps in the
  landing page's "Same group, every app." are made up, in `src/content/demo-apps.ts`; their
  names are placeholders until someone checks them against real apps.
- **The spec comes from tangled.** The site shows the spec there, and its lexicons, under
  `/spec/`, from a copy in `proposal/`. The code and that folder say proposal, an earlier name
  for the spec. Don't edit the copy by hand; use `pnpm sync`, which takes in the spec and the
  published lexicons together (a daily GitHub Action runs it and opens a pull request when
  something changed). It's someone else's document, so its words, names and headings stay as
  written, and what the site does to it is listed in `src/lib/proposal.ts`. See
  `docs/proposal.md`.
- **Lexicons come from the network.** Don't edit `lexicons/` or `lexicons.json` by hand. Use
  `pnpm lexicons add <nsid>`, or `pnpm sync` to update them. Show every schema under the name
  it's published as: the standard's are `org.atgrp.*`, the reference host's
  `fyi.opensocial.*`. See `docs/lexicons.md`.
- **The name.** The site's name and domain are each set once, in `src/lib/site.ts`, because
  neither is final, and the standard's lexicon prefix (`STANDARD_PREFIX`) is set there too.
  Read them from there rather than spelling them out in components. Leave the old name
  where it belongs to someone else (see the top of this file). Don't brainstorm new names
  or check domains from this repo; ask the maintainers first.
- **Writing on the site.** Public copy must not read as AI-written: no em dashes, no stock
  phrases, no hype words, plain sentences that end on something concrete. Copy you write is
  a draft for the maintainers to review; list the strings you wrote in the pull request
  description, not in code comments. Check claims against the current spec before reusing
  old text, and credit Chad Miller for content from docs.opensocial.fyi.
- **Code comments.** A comment says why, not what or when. Keep invariants, units,
  workarounds (naming the browser) and coupling the code can't show. No dates, history or
  names of who asked for what; commit messages hold those. A file's header comment is at
  most three lines.
- **Before committing:** `pnpm check`, `pnpm typecheck` and `pnpm build` all pass.

## Where things are written down

- `docs/site.md`: what's on the site, how each part works and how the code is laid out
- `docs/landing-page.md`: how the landing page works
- `docs/hosting.md`: how it builds and deploys, environment variables, the domain and moving
  hosts
- `docs/lexicons.md`: the lexicon pipeline and open questions about the schemas
- `docs/proposal.md`: how the spec is copied and shown, the check for when it's behind, and
  open questions about it
- `docs/building-with-agents.md`: Start building, the page and prompt for building with an
  AI agent, and open questions about it

A change that alters what one of those says updates it in the same change.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
