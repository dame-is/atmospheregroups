// The agent quick start: short Markdown prompts people copy in one tap and
// paste into whatever AI app they use. Each one says what the standard is in
// a sentence or two, points the agent at the pages it needs, and tells it
// what to ask first. The docs do the rest.
//
// "start" is the one the landing page and the running head copy. It asks which
// of the two ways in someone is here for. "makers" and "organizers" are for
// each way in, and their pages copy them under "Getting started". The quick
// start page (/docs/quick-start/) shows all three in full, in this order.
//
// A draft for Dame to rewrite. Every link here is a page on the site, so a
// page that moves means changing it here too. The prompts name no AI app, and
// tell the agent not to ask for a password: how an agent should get an
// account is still open (docs/building-with-agents.md).
//
// Built from site.url, which is read at build time, so this file is for
// server components only. They pass the finished text to the copy buttons.

import { PUBLISHED_PREFIX } from "@/lib/lexicons";
import { STANDARD_PREFIX, site } from "@/lib/site";

// The guide to the prompts, in the docs.
export const QUICK_START = "/docs/quick-start/";

// The reference host, which publishes the schemas and is the one to call.
const HOST = "https://opensocial.fyi";

const at = (path: string) => `${site.url}${path}`;

// Follows the standard's name in each prompt's first sentence.
const ABOUT = `a proposed open standard for groups on atproto, the network Bluesky runs on. A group gets an account of its own, so it keeps its name, members and roles in every app that supports the standard.`;

const STATUS = `It's a proposal, and some of it doesn't work yet. Check ${at("/docs/status/")} before you tell me something works.`;

function start(): string {
  return `# Getting started with ${site.name}

I'd like to try ${site.name}, ${ABOUT}

Read these before you answer:
- ${at("/docs/")}: what it is
- ${at("/docs/core-concepts/")}: how a group, its spaces and its roles fit together
- ${at("/llms.txt")}: all the docs in one Markdown file, if you can read a long one

Then ask me which of these fits, and help me from there:
1. I make apps, and I want to add groups to one or build something new. Go on from ${at("/makers/")} and ${at("/docs/build/")}.
2. I run a community, and I want it to have a home that isn't tied to one app. Go on from ${at("/organizers/")} and ${at("/projects/")}.

Keep in mind:
- ${STATUS}
- Don't ask me for a password or an app password. Apps sign people in with OAuth.
`;
}

function makers(): string {
  return `# Building with ${site.name}

I make apps, and I want to build with ${site.name}, ${ABOUT} Under the hood, a group is an account (a DID) with permissioned spaces under it.

Read these before you write any code:
- ${at("/llms-full.txt")}: all the docs and every lexicon schema, in one Markdown file
- ${at("/docs/build/")}: how an app talks to a group, and which package versions to pin
- ${at("/docs/build/existing-app/")}: if I'm adding groups to an app I already have

Then ask me what I want to make, or what my app does now. If I don't know yet, suggest the docs' own example as a first project: a page that shows one group's events (${at("/docs/build/example-events/")}).

Keep in mind:
- The docs show the lexicons as \`${STANDARD_PREFIX}*\`. The reference host at ${HOST} publishes them as \`${PUBLISHED_PREFIX}*\`, and that's the name to use in code.
- Spaces need the spaces alpha builds of the atproto packages, pinned exactly as the build guide shows.
- Sign people in with OAuth. Don't ask me for a password or an app password, and keep keys out of this chat.
- ${STATUS}
`;
}

function organizers(): string {
  return `# Running a group with ${site.name}

I run a community, and I'm looking at ${site.name}, ${ABOUT}

Read these before you answer:
- ${at("/organizers/")}: what it offers someone who runs a group
- ${at("/docs/roles-and-access/")}, ${at("/docs/joining-and-invites/")} and ${at("/docs/moderation/")}
- ${at("/projects/")}: the apps and hosts that support groups today

Then ask me about my community: what it is, about how many people, where it meets now and who helps run it. Help me plan:
- which app or host to start it in, from the projects list
- the roles, and who holds each one
- how people join: open to anyone, ask to join, or invite only
- the rules, and who handles reports

Keep in mind:
- ${STATUS} Tell me plainly when something I want isn't ready.
- Before inviting anyone, add a second admin, and a recovery key if the host offers one.
- Don't ask me for a password. I'll sign in to apps myself.
`;
}

export type PromptName = "start" | "makers" | "organizers";

export interface Prompt {
  /** What the button copies. */
  text: string;
  /** What the prompt has the agent do, in a line. */
  blurb: string;
  /** Where the quick start page shows it: the id of the heading over it. */
  href: string;
}

const PROMPTS: Record<PromptName, { build: () => string; blurb: string; anchor: string }> = {
  start: {
    build: start,
    blurb:
      "It points the agent at the docs and asks whether you make apps or run a community. The button at the top of every page copies this one.",
    anchor: "getting-started",
  },
  makers: {
    build: makers,
    blurb:
      "It points the agent at the build guide and every schema, then asks what you want to make.",
    anchor: "building-an-app",
  },
  organizers: {
    build: organizers,
    blurb:
      "It points the agent at roles, joining and moderation, then asks about your community and helps you plan the group.",
    anchor: "running-a-group",
  },
};

export function isPromptName(name: string): name is PromptName {
  return Object.hasOwn(PROMPTS, name);
}

export function agentPrompt(name: PromptName): Prompt {
  const p = PROMPTS[name];
  return { text: p.build(), blurb: p.blurb, href: `${QUICK_START}#${p.anchor}` };
}

// The prompt for a way in's page, by its slug in src/content/audiences.ts.
// Friends and family has none.
export function wayInPrompt(slug: string): Prompt | undefined {
  return slug === "makers" || slug === "organizers" ? agentPrompt(slug) : undefined;
}
