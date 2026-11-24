// The agent quick start: short Markdown prompts people copy in one tap and
// paste into whatever AI app they use. Each one says what the standard is in
// a sentence or two, points the agent at the spec and its lexicons, and tells
// it what to ask first.
//
// "start" is the one the site copies: the landing page's Build with your
// agent, beside Read the spec, and the running head's menu. It's also a
// plain file at PROMPT_FILE (src/app/prompt.txt/route.ts), for when a
// browser won't copy. "organizers" is for the community organizers' page,
// which isn't part of the launch (docs/hosting.md), and copies it under
// "Getting started". The app makers' page, also left out of the launch,
// copies "start".
//
// Until 2026-11-24 they pointed the agent at the docs, and the quick start
// page in the docs (QUICK_START) showed them in full. The launch keeps people
// off the docs (docs/hosting.md), so now they point at the spec, its
// lexicons and llms-full.txt, which holds both. The quick start page is still
// in the repo, and still shows them, for when the docs come back.
//
// A draft for Dame to rewrite. Every link here is a page on the site, so a
// page that moves means changing it here too. The prompts name no AI app, and
// tell the agent not to ask for a password: how an agent should get an
// account is still open (docs/building-with-agents.md).
//
// Built from site.url, which is read at build time, so this file is for
// server components only. They pass the finished text to the copy buttons.

import { PUBLISHED_PREFIX } from "@/lib/lexicons";
import { PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF, PROPOSAL_PREFIX } from "@/lib/proposal";
import { STANDARD_PREFIX, site } from "@/lib/site";

// The guide to the prompts, in the docs, which aren't part of the launch.
export const QUICK_START = "/docs/quick-start/";

// "start" as a plain text file.
export const PROMPT_FILE = "/prompt.txt";

// The published schemas, as the reference host serves them.
const PUBLISHED_LEXICONS = "/reference/lexicons/";

// The reference host, which publishes the schemas and is the one to call.
const HOST = "https://opensocial.fyi";

const at = (path: string) => `${site.url}${path}`;

// Follows the standard's name in each prompt's first sentence.
const ABOUT = `an open spec for groups on atproto, the network Bluesky runs on. A group gets an account of its own, so it keeps its name, members and roles in every app that supports the spec.`;

const STATUS = `The spec is in beta, so parts of it may still change. Tell me plainly when something I want depends on a part that isn't settled, and check a schema against what the reference host publishes before you tell me it works.`;

function start(): string {
  return `# Building with ${site.name}

I want to build with ${site.name}, ${ABOUT} Under the hood, a group is an account (a DID) with permissioned spaces under it.

Read these before you write any code:
- ${at("/llms-full.txt")}: the spec and every lexicon schema, in one Markdown file
- ${at(PROPOSAL_HREF)}: the spec, as a page
- ${at(PROPOSAL_LEXICONS_HREF)}: the lexicons the spec defines
- ${at(PUBLISHED_LEXICONS)}: the lexicons as the reference host publishes them

Then ask me what I'm making, or want to make, and what a group should be able to do in it. If I already have an app, ask about that first.

Keep in mind:
- The spec's drafts name the lexicons \`${PROPOSAL_PREFIX}*\`, and this site shows them as \`${STANDARD_PREFIX}*\`. The reference host at ${HOST} publishes them as \`${PUBLISHED_PREFIX}*\`, and that's the name to use in code.
- Spaces need the spaces alpha builds of the atproto packages.
- Sign people in with OAuth. Don't ask me for a password or an app password, and keep keys out of this chat.
- ${STATUS}
`;
}

function organizers(): string {
  return `# Running a group with ${site.name}

I run a community, and I'm looking at ${site.name}, ${ABOUT}

Read these before you answer:
- ${at("/organizers/")}: what it offers someone who runs a group
- ${at(PROPOSAL_HREF)}: the spec, which covers roles and access, invites and moderation
- ${at("/projects/")}: the apps and hosts that support groups today

Then ask me about my community: what it is, about how many people, where it meets now and who helps run it. Help me plan:
- which app or host to start it in, from the projects list
- the roles, and who holds each one
- how people join: open to anyone, ask to join, or invite only
- the rules, and who handles reports

Keep in mind:
- ${STATUS}
- Before inviting anyone, add a second admin, and a recovery key if the host offers one.
- Don't ask me for a password. I'll sign in to apps myself.
`;
}

export type PromptName = "start" | "organizers";

export interface Prompt {
  /** What the button copies. */
  text: string;
  /** What the prompt has the agent do, in a line. */
  blurb: string;
  /**
   * Where the quick start page shows it: the id of the heading over it. A
   * prompt the page doesn't show has none.
   */
  href?: string;
}

const PROMPTS: Record<PromptName, { build: () => string; blurb: string; anchor?: string }> = {
  start: {
    build: start,
    blurb:
      "It points the agent at the spec and every schema, then asks what you're making and what a group should do in it. It's the one the landing page copies.",
    anchor: "adding-groups-to-your-app",
  },
  organizers: {
    build: organizers,
    blurb:
      "It points the agent at the spec, then asks about your community and helps you plan the group.",
  },
};

export function isPromptName(name: string): name is PromptName {
  return Object.hasOwn(PROMPTS, name);
}

export function agentPrompt(name: PromptName): Prompt {
  const p = PROMPTS[name];
  return {
    text: p.build(),
    blurb: p.blurb,
    href: p.anchor ? `${QUICK_START}#${p.anchor}` : undefined,
  };
}

// The prompt for a way in's page, by its slug in src/content/audiences.ts.
// App makers copy the one the landing page does. Friends and family has none.
export function wayInPrompt(slug: string): Prompt | undefined {
  if (slug === "makers") return agentPrompt("start");
  if (slug === "organizers") return agentPrompt("organizers");
  return undefined;
}
