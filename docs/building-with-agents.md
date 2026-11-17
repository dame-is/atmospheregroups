# Building with an AI agent

Status: not started.

We want a clear path on atmosphericgroups.org for someone to start making things with groups by
asking an AI agent to build them, the way BUSY does for BUSY Bar apps (see
[the BUSY note](inspiration/busy-bar-create-with-ai.md)). The questions below don't need
answers yet. We'll answer them when we get to that point. Add new ones as they come up, and
write the answer under each one once it's decided.

## Open questions

### What's the first project?

BUSY's path ends with the app running on the device on your desk. We have no device, so the
first project needs some other ending you can see: maybe a small app that shows a group's
members and posts, a bot, or a page for one group.

### What does the agent start from?

BUSY points the agent at a scaffolding tool (`busy-tools`) and a fixed list of device APIs.
As far as this repo knows, Atmospheric Groups has no starter project or CLI yet. Either one gets
made, or the instructions pick existing atproto libraries and say how to use them.

What exists now: the site serves the docs as `/llms.txt`, and the docs with every schema as
`/llms-full.txt`, generated from the same MDX as the pages (`src/lib/llms.ts`). An agent
could start from either.

### How does the agent get an account, and what happens to the credentials?

Making a group means writing records with an atproto account. BUSY's page tells people to
keep secrets away from the agent, but here the agent may need to act for someone. A
throwaway test account, OAuth, or something else; this needs a decision before we tell a
beginner's agent anything.

### Which lexicons does the agent use?

The published `fyi.opensocial.*` schemas and the proposal's `group.opensocial.*` drafts
differ. That's the open question in [lexicons.md](lexicons.md), and the agent instructions
depend on how it's settled.

### Where do the agent's instructions live, and who keeps them current?

BUSY's prompt links to `go.busy.app/agents`, a short link on their domain that redirects to
a file in their firmware repo. Ours would sit on atmosphericgroups.org, the home of the standard,
rather than on a host's site. The site is a static export, so the link would be a file or
page the site serves unless the host's config adds a redirect (see
[hosting.md](hosting.md)). The exact URL is open, and so is who updates the file when the
standard changes.

### Which agents do we name?

BUSY names Claude Code, Codex, Cursor and GitHub Copilot in agent mode. We could name some,
all, or none.
