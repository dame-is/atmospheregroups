// The agent quick start: short Markdown prompts people copy in one tap and
// paste into whatever AI app they use. Each one says what the standard is in
// a sentence or two, points the agent at the spec and its lexicons, and tells
// it what to ask first.
//
// "start" is the one the site copies: the landing page's Build with your
// agent, beside Read the spec, and the running head's menu. It's also a
// plain file at PROMPT_FILE (src/app/prompt.txt/route.ts), for when a
// browser won't copy. Until 2026-11-30 there was a second, for the community
// organizers' page, which went when that page was taken out of the repo.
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

import { HOST_PREFIX } from "@/lib/lexicons";
import { PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { STANDARD_PREFIX, site } from "@/lib/site";

// The guide to the prompts, in the docs, which aren't part of the launch.
export const QUICK_START = "/docs/quick-start/";

// "start" as a plain text file.
export const PROMPT_FILE = "/prompt.txt";

// The schemas as published on the network: the standard's and the reference
// host's.
const PUBLISHED_LEXICONS = "/reference/lexicons/";

// The reference host, which publishes schemas of its own.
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
- ${at(PUBLISHED_LEXICONS)}: the lexicons as published, the standard's and the reference host's

Then ask me what I'm making, or want to make, and what a group should be able to do in it. If I already have an app, ask about that first.

Keep in mind:
- The standard's lexicons are \`${STANDARD_PREFIX}*\`, published on the network under those names. The reference host at ${HOST} publishes its own versions as \`${HOST_PREFIX}*\`, which differ in places. Check which names a host serves before you write code against it.
- Spaces need the spaces alpha builds of the atproto packages.
- Sign people in with OAuth. Don't ask me for a password or an app password, and keep keys out of this chat.
- ${STATUS}
`;
}

export type PromptName = "start";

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
