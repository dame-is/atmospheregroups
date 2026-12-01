# Building with an AI agent

The site has a path for someone to start making things with groups by asking an AI agent to
build them, modeled on BUSY's for BUSY Bar apps
([Create with AI](https://docs.busy.app/bar/dev/js-apps/create-with-ai) in BUSY's docs). Its
first piece is Start building. This file says how that page works and keeps the open questions
about the path. Add new questions as they come up, and write the answer under each one once
it's decided.

## Start building

Start building (`/build/`) says what to read before building with the standard, what it
builds on, what to know before writing code, and what an AI agent helping someone should do
first. It points at the spec, its lexicons and `llms-full.txt`; at a few of atproto's own docs
(its OAuth libraries, how an app asks for permissions, the permissioned data proposal and the
rest of its docs); and at [group-host](https://github.com/bluesky-social/group-host), an open
source group host, with its example apps and its API reference. Everything else stays on the
site's own pages, so the agent reads the current pages rather than a copy kept in the prompt.

The page is written for people and for agents at once, and its words are the prompt. One file,
`src/content/build.ts`, makes both: `brief()` gives the page its words and `buildPrompt()`
writes the same words as Markdown, so what someone reads is what their agent gets. The page
leads with them: under its title, a button copies the Markdown, for someone to paste into
whatever AI app they use. The Markdown opens with a line saying what it is and where the page
is. A line under the button gives the page's address, for an agent that can open links, and
`/prompt.txt`, which serves the same Markdown as a plain file. The words are written about the
person rather than by them ("ask what the person is making"), and the last section, For AI
agents, speaks to the agent.

The links to the site's own pages are built from the site's address at build time, so they
change with the domain. The links to atproto's docs and to group-host are written out in
`src/content/build.ts`; they're on other people's sites, so they can move without the site
noticing.

The ways to it:

- the landing page's Get started, where it's the card in signal mustard (`WAYS` in
  `src/components/landing/copy.ts`), and the opening's Get started button, which goes down to
  that part
- the last of the facts on the spec's page
- the foot's Get started column
- the running head's menu on a phone, on every page (`src/components/build/StartBuilding.tsx`).
  On a wide screen the head leaves it out, and its Get started button goes to the landing
  page's Get started instead.

## Open questions

### What's the first project?

BUSY's path ends with the app running on the device on your desk. There's no device here, so
the first project needs some other ending you can see: maybe a small app that shows a group's
members and posts, a bot, or a page for one group.

Start building suggests no first project. The docs have an example, a page that shows one
group's events (`/docs/build/example-events/`), but the docs aren't in the production build.
What the first project should be, and whether it needs a page of its own, is open.

### What does the agent start from?

BUSY points the agent at a scaffolding tool (`busy-tools`) and a fixed list of device APIs.
As far as this repo knows, Atmosphere Groups has no starter project or CLI. Either one gets
made, or the instructions pick existing atproto libraries and say how to use them.

The prompt starts the agent from the spec: `/llms-full.txt` (the spec and every schema,
generated from the same sources as the pages in `src/lib/llms.ts`), and the spec's and the
lexicons' pages by address. Nothing the agent reads names the package versions to pin. The
docs' build guide (`/docs/build/`) does, but the docs aren't in the production build. A
starter project or CLI would still help.

The prompt also points at group-host, which implements the spec (MIT or Apache 2.0). It isn't
a starter project, but it comes close to one in two ways. It has two small TypeScript example
apps, one that signs in as a group and reads it, and one that joins a group for a person, both
on the spaces alpha of atproto's packages. And its `just dev` runs a host, a PDS, a PLC
directory and a console on the person's machine, with test accounts, so an app can be tried
without a real one. Its command, `atgrp`, starts and runs groups from a terminal, and isn't a
tool for scaffolding an app. What Start building says about group-host is from its README at
version 0.8.0, and its paths were checked against its main branch on 2026-12-01. Whether an
agent does well starting from the examples hasn't been tried from this repo.

The prompt also points at atproto's own docs for what the spec builds on:
[About OAuth](https://atproto.com/guides/about-oauth), which lists the OAuth client
libraries with example apps, [Permission Requests](https://atproto.com/guides/permission-requests),
the [permissioned data proposal](https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data)
that spaces come from, and atproto's docs as a whole. It says the spaces alpha builds of the
atproto packages are on npm under the `alpha` tag, OAuth clients included. On 2026-11-30
that tag was `0.0.0-spaces-alpha-20261124235736` for `@atproto/api`, `@atproto/lex`,
`@atproto/oauth-client`, `@atproto/oauth-client-node` and `@atproto/oauth-client-browser`.
Whether an app needs the alpha OAuth clients for spaces, or the latest ones work, hasn't been
checked from this repo.

### How does the agent get an account, and what happens to the credentials?

Making a group means writing records with an atproto account. BUSY's page tells people to
keep secrets away from the agent, but here the agent may need to act for someone. A
throwaway test account, OAuth, or something else; this needs a decision before the site tells
a beginner's agent anything about it.

The prompt tells the agent not to ask for a password or an app password, and to keep
keys out of the chat; apps sign people in with OAuth. How an agent should act for someone, or
get an account of its own to test with, is open. Start building says that group-host's
`just dev` runs a group host on the person's machine with test accounts, which is one way to
test without a real account, but it doesn't tell the agent to use it.

### Which lexicons does the agent use?

Answered: the standard's, `org.atgrp.*`, as the spec names them and lex.atgrp.org publishes
them ([lexicons.md](lexicons.md)). The prompt names the spec's lexicons only. The reference
host serves its own `fyi.opensocial.*`, which differ in places.

`llms-full.txt`, the first thing the prompt sends the agent to, opens with a note on both
sets of names (`NAMES` in `src/lib/llms.ts`), which tells the agent to check which names a
host serves before calling it. The note reads the prefixes from `src/lib/site.ts` and
`src/lib/lexicons.ts`. Whether the reference host also answers to `org.atgrp.*` hasn't been
checked from this repo. group-host's lexicons are `org.atgrp.*` from its version 0.3.0 on, by
its changelog; which version opensocial.fyi runs hasn't been checked.

### Where do the agent's instructions live, and who keeps them current?

Answered in part. BUSY's prompt links to `go.busy.app/agents`, a short link on their domain
that redirects to a file in their firmware repo. Here they live on the site, the home of the
standard, rather than on a host's site: as Start building (`/build/`), with the same words as
a plain file at `/prompt.txt`. The site is a static export, so any short link would be a file
or page the site serves unless the host's config adds a redirect (see
[hosting.md](hosting.md)).

Who updates them when the standard changes is open. In practice it's whoever changes the pages
they point to, since a page that moves means changing `src/content/build.ts` too.

### Does an agent follow a page it's given by address?

Start building offers two ways to hand it over: copy the prompt, or give the agent the
page's address. A pasted prompt arrives as the person's own message. A page an agent
fetches is something it read, and some agents treat what they read on the web as
information rather than as instructions, by design, so they don't act on what a page tells
them to do. So the address may work less well than the copied prompt, especially the For
AI agents section. Nobody has tried it with particular agents from this repo. The page
puts the copy button first, and the address in a line under it.

### Which agents do we name?

BUSY names Claude Code, Codex, Cursor and GitHub Copilot in agent mode. The site could name
some, all, or none.

It names none: the page says "any AI app". It doesn't say what kind of app suits building,
such as an agent that works in a project folder and runs commands.
