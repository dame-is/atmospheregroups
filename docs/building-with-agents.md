# Building with an AI agent

Status: started. The first piece is Start building, a page that is also the prompt.

We want a clear path on atmospheregroups.org for someone to start making things with groups by
asking an AI agent to build them, the way BUSY does for BUSY Bar apps
([Create with AI](https://docs.busy.app/bar/dev/js-apps/create-with-ai) in BUSY's docs). Add new questions as they come up,
and write the answer under each one once it's decided.

## What's there now

Start building (`/build/`), since 2026-12-01: what to read before building with the
standard, what it builds on, what to know before writing code, and what an AI agent
helping someone should do first. It points at the spec, its lexicons and `llms-full.txt`,
then at a few of atproto's own docs (its OAuth libraries, how an app asks for permissions,
the permissioned data proposal and the rest of its docs), and since 2026-12-01 at
[group-host](https://github.com/bluesky-social/group-host), an open source group host, with
its example apps and its API reference. The rest stays on the site, so the agent reads the
current pages rather than a copy kept in the prompt.

The page is written for people and for agents at once, and its words are the prompt. It
leads with them: under its title, a button copies them as Markdown, for someone to paste
into whatever AI app they use; the Markdown opens with a line saying what it is and where
the page is. A line under it gives the page's address, for an agent that can open links,
and `/prompt.txt`, which serves the same Markdown as a plain file. One file, `src/content/build.ts`, makes both the page and the
Markdown, so what someone reads is what their agent gets. It's written about the person
rather than by them ("ask what the person is making"), and its last section, For AI
agents, speaks to the agent.

The ways to it: the landing page, which leads with it as Get started's card, and whose
opening's Get started goes down to that card; the last of the facts on the spec's page; the foot's Get
started; and the running head's menu on a phone, on every page. On a wide screen the head leaves it out,
and its Get started goes to the landing page's.

Before 2026-12-01 the same places had buttons that copied a prompt the page didn't show,
written as the person talking to their agent ("I want to build with..."), and the spec's
page had one as a block in signal mustard over the spec's text. The quick start page in
the docs (`/docs/quick-start/`) showed that prompt in full; it was taken out when Start
building replaced it.

There was a second prompt, Running a group (`organizers`), which the community organizers'
page copied, and the app makers' page copied the first. Both pages, and the second prompt,
were taken out of the repo on 2026-11-30. The landing page used to copy a third, Getting
started, which asked whether someone makes apps or runs a community and sent them to the
page for that. Its place went to the app prompt when the landing page narrowed to adding
groups to an app.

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

Since 2026-12-01 the prompt also points at
[group-host](https://github.com/bluesky-social/group-host), an open source group host that
implements the spec (MIT or Apache 2.0). It isn't a starter project, but it comes close to
one in two ways. It has two small TypeScript example apps, one that signs in as a group and
reads it, and one that joins a group for a person, both on the spaces alpha of atproto's
packages. And its `just dev` runs a host, a PDS, a PLC directory and a console on the
person's machine, with test accounts, so an app can be tried without a real one. Its
command, `atgrp`, starts and runs groups from a terminal, and isn't a tool for scaffolding
an app. Whether an agent does well starting from the examples hasn't been tried from this
repo.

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
should act for someone, or get an account of its own to test with, is still open. Since
2026-12-01 Start building says that group-host's `just dev` runs a group host on the
person's machine with test accounts, which is one way to test without a real account. It
doesn't tell the agent to use it.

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
answers to `org.atgrp.*` hasn't been checked from this repo. group-host, which the prompt
points at since 2026-12-01, renamed its lexicons from `fyi.opensocial.*` to `org.atgrp.*` in
its 0.3.0 (2026-11-25), by its changelog. Which version opensocial.fyi runs hasn't been
checked either.

### Where do the agent's instructions live, and who keeps them current?

BUSY's prompt links to `go.busy.app/agents`, a short link on their domain that redirects to
a file in their firmware repo. Ours would sit on atmospheregroups.org, the home of the standard,
rather than on a host's site. The site is a static export, so the link would be a file or
page the site serves unless the host's config adds a redirect (see
[hosting.md](hosting.md)).

Answered on 2026-12-01: they live on the site, as Start building (`/build/`), with the
same words as a plain file at `/prompt.txt`. The words are in `src/content/build.ts`, and
their links to the site are built from the site's address at build time, so they change
with the domain. Their links to atproto's docs are written out. Who updates them when the
standard changes is still open; for now it's whoever changes the pages they point to, since
a page that moves means changing the brief too.

### Does an agent follow a page it's given by address?

Start building offers two ways to hand it over: copy the prompt, or give the agent the
page's address. A pasted prompt arrives as the person's own message. A page an agent
fetches is something it read, and some agents treat what they read on the web as
information rather than as instructions, by design, so they don't act on what a page tells
them to do. So the address may work less well than the copied prompt, especially the For
AI agents section. Nobody has tried it with particular agents from this repo yet. The page
puts the copy button first, and the address in a line under it.

### Which agents do we name?

BUSY names Claude Code, Codex, Cursor and GitHub Copilot in agent mode. We could name some,
all, or none.

For now, none. The site says "any AI app". The quick start page used to say what kind of
app suits each path: an agent that works in a project folder and runs commands for building
an app, a chat for planning a group. Start building doesn't say yet.
