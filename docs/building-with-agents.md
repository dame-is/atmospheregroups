# Building with an AI agent

Status: started. The first piece is the agent quick start.

We want a clear path on atmosphericgroups.org for someone to start making things with groups by
asking an AI agent to build them, the way BUSY does for BUSY Bar apps (see
[the BUSY note](inspiration/busy-bar-create-with-ai.md)). Add new questions as they come up,
and write the answer under each one once it's decided.

## What's there now

The agent quick start: a short Markdown prompt that one tap copies, for someone to paste
into whatever AI app they use. Each prompt says what the standard is in a sentence or two,
points the agent at the pages it needs and tells it what to ask first. The rest stays in the
docs, so the agent reads the current pages rather than a copy kept in the prompt.

There are two, in `src/content/prompts.ts`:

- **Adding groups to your app** (`start`), which points the agent at the build guide and
  every schema and asks what the app does and what a group should do in it. It's the one the
  site copies: the landing page has it as one of its two doors, the other being the docs,
  and again in the ending, and the running head's menu has it on a phone, on every page. On
  a wide screen the head leaves it out. The app makers' page copies it too.
- **Running a group** (`organizers`), copied from the organizers' page.

The app makers' and organizers' pages aren't part of the launch (see
[hosting.md](hosting.md)), so for now the first prompt is the only one anyone outside a
preview sees. The landing page used to copy a third, Getting started, which asked whether
someone makes apps or runs a community and sent them to the page for that. Its place went to
the app prompt when the landing page narrowed to adding groups to an app.

The quick start page (`/docs/quick-start/`) shows the app prompt in full with a button that
copies it, says what to paste it into and what the agent reads, and lists what to watch for.
llms.txt writes the prompt out too.

## Open questions

### What's the first project?

BUSY's path ends with the app running on the device on your desk. We have no device, so the
first project needs some other ending you can see: maybe a small app that shows a group's
members and posts, a bot, or a page for one group.

For now the app prompt suggests the docs' own example, a page that shows one group's
events (`/docs/build/example-events/`), when someone doesn't know what to make. Whether that's
the right first project, and whether it needs a page of its own, is still open.

### What does the agent start from?

BUSY points the agent at a scaffolding tool (`busy-tools`) and a fixed list of device APIs.
As far as this repo knows, Atmospheric Groups has no starter project or CLI yet. Either one gets
made, or the instructions pick existing atproto libraries and say how to use them.

For now the prompts start the agent from the docs: `/llms.txt` (the docs) or `/llms-full.txt`
(the docs and every schema), both generated from the same MDX as the pages
(`src/lib/llms.ts`), and a few pages by address. The build guide names the package versions
to pin. A starter project or CLI would still help.

### How does the agent get an account, and what happens to the credentials?

Making a group means writing records with an atproto account. BUSY's page tells people to
keep secrets away from the agent, but here the agent may need to act for someone. A
throwaway test account, OAuth, or something else; this needs a decision before we tell a
beginner's agent anything.

For now every prompt tells the agent not to ask for a password or an app password, and the
quick start page says the same to the reader: apps sign people in with OAuth. How an agent
should act for someone, or get an account of its own to test with, is still open.

### Which lexicons does the agent use?

The published `fyi.opensocial.*` schemas and the proposal's `group.opensocial.*` drafts
differ. That's the open question in [lexicons.md](lexicons.md), and the agent instructions
depend on how it's settled.

For now the app prompt says what the docs say: they show `org.atmosphericgroups.*`,
and code that calls the reference host uses the published `fyi.opensocial.*` names. The
prompts read the prefixes from `src/lib/site.ts` and `src/lib/lexicons.ts`, so they follow
any change there.

### Where do the agent's instructions live, and who keeps them current?

BUSY's prompt links to `go.busy.app/agents`, a short link on their domain that redirects to
a file in their firmware repo. Ours would sit on atmosphericgroups.org, the home of the standard,
rather than on a host's site. The site is a static export, so the link would be a file or
page the site serves unless the host's config adds a redirect (see
[hosting.md](hosting.md)).

Answered for the prompts: they live in `src/content/prompts.ts`, and their links are built
from the site's address at build time, so they change with the domain. The quick start page
at `/docs/quick-start/` is where people read them. Who updates them when the standard
changes is still open; for now it's whoever changes the pages they point to, since a page
that moves means changing the prompt too.

### Which agents do we name?

BUSY names Claude Code, Codex, Cursor and GitHub Copilot in agent mode. We could name some,
all, or none.

For now, none. The site says "any AI app", and the quick start page says what kind of app
suits each path: an agent that works in a project folder and runs commands for building an
app, a chat for planning a group.
