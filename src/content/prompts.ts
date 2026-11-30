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
// Until 2026-11-30 "start" also sent the agent to the published lexicons
// (/reference/lexicons/) and told it about the reference host's own
// fyi.opensocial.* names. Dame took the reference host out of the prompt;
// llms-full.txt, which the agent reads first, still opens with that note
// (NAMES in src/lib/llms.ts). In its place the prompt points at a few of
// atproto's own docs, for what the spec builds on: its OAuth libraries, how
// an app asks for permissions, and the permissioned data proposal that spaces
// come from.
//
// A draft for Dame to rewrite. The site's own links are built from site.url,
// so a page that moves means changing it here too. The atproto links are on
// someone else's site (ATPROTO below, checked on 2026-11-30), so they can
// move without the site knowing. The prompts name no AI app, and tell the
// agent not to ask for a password: how an agent should get an account is
// still open (docs/building-with-agents.md).
//
// Built from site.url, which is read at build time, so this file is for
// server components only. They pass the finished text to the copy buttons.

import { EXTERNAL } from "@/lib/nav";
import { PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { site } from "@/lib/site";

// The guide to the prompts, in the docs, which aren't part of the launch.
export const QUICK_START = "/docs/quick-start/";

// "start" as a plain text file.
export const PROMPT_FILE = "/prompt.txt";

// atproto's docs that the prompt points at. about-oauth lists the OAuth
// client libraries for each language, with example apps; permission-requests
// is how an app asks for permissions in the OAuth flow, which is how the spec
// has an app ask for access to a group account.
const ATPROTO = {
  oauth: `${EXTERNAL.atproto}/guides/about-oauth`,
  permissions: `${EXTERNAL.atproto}/guides/permission-requests`,
  docs: `${EXTERNAL.atproto}/docs`,
};

const at = (path: string) => `${site.url}${path}`;

// Follows the standard's name in each prompt's first sentence.
const ABOUT = `an open spec for groups on atproto, the network Bluesky runs on. A group gets an account of its own, so it keeps its name, members and roles in every app that supports the spec.`;

const STATUS = `The spec is in beta, so parts of it may still change. Tell me plainly when something I want depends on a part that isn't settled.`;

function start(): string {
  return `# Building with ${site.name}

I want to build with ${site.name}, ${ABOUT} Under the hood, a group is an account (a DID) with permissioned spaces under it.

Read these before you write any code:
- ${at("/llms-full.txt")}: the spec and every lexicon schema, in one Markdown file
- ${at(PROPOSAL_HREF)}: the spec, as a page
- ${at(PROPOSAL_LEXICONS_HREF)}: the lexicons the spec defines

For the parts of atproto the spec builds on:
- ${ATPROTO.oauth}: atproto's OAuth client libraries, with example apps
- ${ATPROTO.permissions}: how an app asks for permissions when it signs someone in, which is also how it asks for access to a group account
- ${EXTERNAL.spaces}: the permissioned data proposal that spaces come from
- ${ATPROTO.docs}: the rest of atproto's docs

Then ask me what I'm making, or want to make, and what a group should be able to do in it. If I already have an app, ask about that first.

Keep in mind:
- Spaces need the spaces alpha builds of the atproto packages, published on npm under the \`alpha\` tag, OAuth clients included.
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
      "It points the agent at the spec, every schema and atproto's OAuth libraries, then asks what you're making and what a group should do in it. It's the one the landing page copies.",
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
