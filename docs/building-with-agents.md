# Building with an AI agent

Status: started. The first piece is the agent quick start.

We want a clear path on atmospheregroups.org for someone to start making things with groups by
asking an AI agent to build them, the way BUSY does for BUSY Bar apps
([Create with AI](https://docs.busy.app/bar/dev/js-apps/create-with-ai) in BUSY's docs). Add new questions as they come up,
and write the answer under each one once it's decided.

## What's there now

The agent quick start: a short Markdown prompt that one tap copies, for someone to paste
into whatever AI app they use. Each prompt says what the standard is in a sentence or two,
points the agent at the pages it needs and tells it what to ask first. The rest stays on
the site, so the agent reads the current pages rather than a copy kept in the prompt. Since
2026-11-24 that's the spec and its lexicons, since the docs aren't part of the launch.

There's one, in `src/content/prompts.ts`:

- **Building with Atmosphere Groups** (`start`), which points the agent at the spec, its
  lexicons and `llms-full.txt`, then at a few of atproto's own docs (its OAuth libraries, how
  an app asks for permissions, the permissioned data proposal and the rest of its docs), and
  asks what someone is making and what a group should do in it. It's the one the site copies: the landing page's Get started has
  it as Build with your agent, beside Read the spec, the foot's Build with your agent
  scrolls there, and the running head's menu has it on a phone, on every page, under the same name. On a wide
  screen the head leaves it out. It's also a plain file at `/prompt.txt`, which the landing
  page names when a browser won't let it copy.

There was a second, Running a group (`organizers`), which the community organizers' page
copied, and the app makers' page copied the first. Both pages, and the second prompt, were
taken out of the repo on 2026-11-30. The landing page used to copy a third, Getting started, which asked whether
someone makes apps or runs a community and sent them to the page for that. Its place went to
the app prompt when the landing page narrowed to adding groups to an app.

The quick start page (`/docs/quick-start/`) shows the app prompt in full with a button that
copies it, says what to paste it into and what the agent reads, and lists what to watch for.
It's off the site with the rest of the docs for now, so nothing links to it.

## Open questions

### What's the first project?

BUSY's path ends with the app running on the device on your desk. We have no device, so the
first project needs some other ending you can see: maybe a small app that shows a group's
members and posts, a bot, or a page for one group.

Until 2026-11-24 the app prompt suggested the docs' own example, a page that shows one
group's events (`/docs/build/example-events/`), when someone didn't know what to make. With
the docs off the site it suggests nothing. What the first project should be, and whether it
needs a page of its own, is still open.

### What does the agent start from?

BUSY points the agent at a scaffolding tool (`busy-tools`) and a fixed list of device APIs.
As far as this repo knows, Atmosphere Groups has no starter project or CLI yet. Either one gets
made, or the instructions pick existing atproto libraries and say how to use them.

For now the prompts start the agent from the spec: `/llms-full.txt` (the spec and every
schema, generated from the same sources as the pages in `src/lib/llms.ts`), and the spec's
and the lexicons' pages by address. Until 2026-11-24 they started it from the docs, whose
build guide names the package versions to pin; with the docs off the site, nothing the
agent reads names them. A starter project or CLI would still help.

Since 2026-11-30 the prompt also points at atproto's own docs for what the spec builds on:
[About OAuth](https://atproto.com/guides/about-oauth), which lists the OAuth client
libraries with example apps, [Permission Requests](https://atproto.com/guides/permission-requests),
the [permissioned data proposal](https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data)
that spaces come from, and atproto's docs as a whole. It says the spaces alpha builds of the
atproto packages are on npm under the `alpha` tag, OAuth clients included. On 2026-11-30
that tag was `0.0.0-spaces-alpha-20261124235736` for `@atproto/api`, `@atproto/lex`,
`@atproto/oauth-client`, `@atproto/oauth-client-node` and `@atproto/oauth-client-browser`.
Whether an app needs the alpha OAuth clients for spaces, or the latest ones work, hasn't been
checked from this repo. These links are on someone else's site, so they can move without the
site noticing.

### How does the agent get an account, and what happens to the credentials?

Making a group means writing records with an atproto account. BUSY's page tells people to
keep secrets away from the agent, but here the agent may need to act for someone. A
throwaway test account, OAuth, or something else; this needs a decision before we tell a
beginner's agent anything.

For now every prompt tells the agent not to ask for a password or an app password: apps
sign people in with OAuth. How an agent
should act for someone, or get an account of its own to test with, is still open.

### Which lexicons does the agent use?

Settled on 2026-11-30: the standard's are `org.atgrp.*`, as the spec names them and
lex.atgrp.org publishes them ([lexicons.md](lexicons.md)). The reference host still serves its
own `fyi.opensocial.*`, which differ in places.

Until 2026-11-30 the app prompt named both, and told the agent to check which names a host
serves before writing code against it. Dame took the reference host out of the prompt that
day, along with its link to the published lexicons, which list the reference host's too. The
prompt names the spec's lexicons only. `llms-full.txt`, the first thing it sends the agent to,
still opens with the note on both sets of names (`NAMES` in `src/lib/llms.ts`), which reads
the prefixes from `src/lib/site.ts` and `src/lib/lexicons.ts`. Whether the reference host also
answers to `org.atgrp.*` hasn't been checked from this repo.

### Where do the agent's instructions live, and who keeps them current?

BUSY's prompt links to `go.busy.app/agents`, a short link on their domain that redirects to
a file in their firmware repo. Ours would sit on atmospheregroups.org, the home of the standard,
rather than on a host's site. The site is a static export, so the link would be a file or
page the site serves unless the host's config adds a redirect (see
[hosting.md](hosting.md)).

Answered for the prompts: they live in `src/content/prompts.ts`, and their links to the site
are built from the site's address at build time, so they change with the domain. Their links
to atproto's docs are written out. The landing page's
prompt is at `/prompt.txt` for anyone who wants to read it, and the quick start page at
`/docs/quick-start/` showed both until the docs came off the site. Who updates them when the standard
changes is still open; for now it's whoever changes the pages they point to, since a page
that moves means changing the prompt too.

### Which agents do we name?

BUSY names Claude Code, Codex, Cursor and GitHub Copilot in agent mode. We could name some,
all, or none.

For now, none. The site says "any AI app", and the quick start page says what kind of app
suits each path: an agent that works in a project folder and runs commands for building an
app, a chat for planning a group.
