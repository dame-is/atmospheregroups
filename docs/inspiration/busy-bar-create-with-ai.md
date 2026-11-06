# BUSY Bar: Create apps with AI

Saved on 2026-11-06 as a reference for one thing we want on opensocial.group: a clear
path for someone to start making things with groups by asking an AI agent to do it.

- The page: <https://docs.busy.app/bar/dev/js-apps/create-with-ai> (it says "Updated 05 Nov
  2026")
- The link its prompt sends the agent to: <https://go.busy.app/agents>. On 2026-11-06 it
  redirected to
  [`applications_js/AGENTS.md`](https://github.com/busy-app/busybar-firmware/blob/dev/applications_js/AGENTS.md)
  in BUSY's public firmware repo.
- The image is from BUSY's launch email for JS apps.

![Create apps with AI: a laptop running an AI agent that reads agents.md, with a .tgz going over a cable to a BUSY Bar showing a pixel game](busy-bar-create-with-ai.jpg)

## What the page does

It's short. It opens by saying you don't have to write code, then lists what you need: a
BUSY Bar on firmware 1.3.1 or later, a computer and a USB cable, and an agent that can run
commands on your computer. It names Claude Code, Codex, Cursor and GitHub Copilot in agent
mode as examples.

Then five steps: plug in the device and open its local address to check it's there, make an
empty folder and open your agent in it, paste the prompt, let the agent work (it may ask to
install Node.js or run commands), then look at the device and tell the agent what to change.

The prompt is three lines, and you only change the middle one:

```
Read https://go.busy.app/agents and follow it.
Create a BUSY Bar JS app that shows how many days are left until New Year.
My BUSY Bar is connected over USB. Build the app, install it and run it.
```

After that come four ideas you can swap in for the middle line (a Bitcoin price, a 25
minute countdown set with the scroll wheel, a GitHub star count, a random quote on button
press), four tips (think small because the screen is 72x16 pixels, describe what you see or
paste the error, ask for settings, keep secrets out of what you give the agent), a warning
that the agent runs commands on your computer, and links to sharing your app and to their
Build a JS app guide.

## What the AGENTS.md behind the link does

About 160 lines, addressed to the agent. It has:

- Ground rules: what not to touch (the firmware), where to start (their scaffolding tool,
  `busy-tools`), how apps talk to the device, which document is the real reference, and
  "if a feature seems to need a firmware change, stop and tell the user."
- A development loop with commands: scaffold, write, build, then install, run and stop on
  the device.
- The exact list of device API endpoints an app is allowed to call.
- A "Before finishing" checklist, ending with: install and launch it on a device if one is
  available, "If not, say so."

## What seems worth borrowing

- **One prompt, one line to change.** The person only says what they want. The other lines
  point the agent at the instructions and say where the result should end up.
- **A short link on our own domain.** The docs page stays short and the agent instructions
  can change behind the link. For us that link would sit on opensocial.group, the home of the
  standard, rather than on a host's site. The site is a static export, so it would be a file
  or a page the site serves rather than a server redirect, unless the host's config adds
  one (see `docs/hosting.md`).
- **The instructions are for the agent.** Rules, commands, an allowed list, a checklist and
  clear places to stop and ask. The page for people stays about the person.
- **Ideas sized to the platform.** Each one fits on a 72x16 screen. Ours would need to fit
  what a beginner can do with groups on day one.
- **Saying plainly what the agent will do on your computer** and what not to hand it.
- **A finish line you can see.** The app runs on the thing on your desk. We'd want a
  similar moment: the group shows up somewhere you can look at it.

## What it doesn't answer for us

These are still open.

- **What the first project is.** There's no device. Maybe a small app that shows a group's
  members and posts, a bot, or a page for one group. We'd want to pick something that ends
  with something you can see.
- **What the agent starts from.** BUSY has a scaffolding tool and a stable device API. As
  far as this repo knows, we have no starter project or CLI for Open Social yet, and the
  agent would need one, or a clear choice of existing atproto libraries.
- **Accounts and secrets.** Making a group means writing records with an atproto account,
  so "keep secrets out" matters more here than on BUSY's page. A test account, OAuth, or
  something else; this needs a decision before we tell a beginner's agent anything.
- **Which lexicons the agent uses.** The published `fyi.opensocial.*` schemas and the
  proposal's `group.opensocial.*` drafts differ (see `docs/lexicons.md`). The agent
  instructions can't settle that on their own.
- **Which agents to name,** if any.
