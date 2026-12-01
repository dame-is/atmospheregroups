// Start building (/build/, src/app/(site)/build/page.tsx): what to read
// before building with the standard, what it builds on, what to know before
// writing code, and what an AI agent helping someone should do first. One
// text for two readers. The page shows it to people, and buildPrompt() writes
// the same words as Markdown, which the page's button copies for someone to
// paste into whatever AI app they use, and /prompt.txt serves as a plain
// file. An agent that can open links can read the page itself instead.
//
// Since 2026-12-01. Before, the site's ways in were buttons that copied a
// prompt nobody saw on the page, written as the person talking to their
// agent ("I want to build with..."). Now the words are on a page anyone can
// read or hand to an agent by its address, and they're written about the
// person rather than by them. The section for agents speaks to the agent.
//
// The prompt points the agent at the spec, its lexicons and llms-full.txt,
// which holds both, and at a few of atproto's own docs for what the spec
// builds on. Since 2026-12-01 it also points at group-host, an open source
// group host, as code to read, run and build on; Dame asked for it to be
// promoted that way. Until 2026-11-24 it pointed at the docs, which aren't part of
// the launch (docs/hosting.md). Until 2026-11-30 it also told the agent about
// the reference host's own fyi.opensocial.* names; llms-full.txt still opens
// with that note (NAMES in src/lib/llms.ts).
//
// A draft for Dame to rewrite. Its facts about groups are from the spec
// (proposal/spec.md, The model and Group hosts), as of commit 0885261. The site's own
// links are built from site.url, so a page that moves means changing it here
// too. The atproto links are on someone else's site (ATPROTO below, checked
// on 2026-11-30), and so are group-host's (GROUP_HOST below), so they can
// move without the site knowing. It names no AI
// app, and tells the agent not to ask for a password: how an agent should get
// an account is still open (docs/building-with-agents.md).
//
// Built from site.url and the spec's files, which are read at build time, so
// this file is for server components only. They pass the finished words to
// the page and the copy button.

import { BUILD_HREF, EXTERNAL } from "@/lib/nav";
import { draftLexicons, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { STANDARD_PREFIX, site } from "@/lib/site";

// The prompt as a plain text file (src/app/prompt.txt/route.ts).
export const PROMPT_FILE = "/prompt.txt";

// atproto's docs the brief points at. about-oauth lists the OAuth client
// libraries for each language, with example apps; permission-requests is how
// an app asks for permissions in the OAuth flow, which is how the spec has an
// app ask for access to a group account.
const ATPROTO = {
  oauth: `${EXTERNAL.atproto}/guides/about-oauth`,
  permissions: `${EXTERNAL.atproto}/guides/permission-requests`,
  docs: `${EXTERNAL.atproto}/docs`,
};

// group-host's repository and two of its pages, on GitHub. What the brief
// says about it is from its README as of version 0.8.0 (2026-11-30), and the
// paths were checked against its main branch on 2026-12-01.
const GROUP_HOST = {
  repo: EXTERNAL.groupHost,
  examples: `${EXTERNAL.groupHost}/tree/main/examples`,
  api: `${EXTERNAL.groupHost}/blob/main/docs/reference/api.md`,
};

/** A page the brief points at: on the site, by its path, or anywhere else. */
export interface BriefLink {
  name: string;
  href: string;
  /** A sentence on what's there. */
  note: string;
}

/**
 * One part of the brief, under its heading. Its words may hold `code` in
 * backticks, as Markdown writes it; the page sets that in the code face.
 */
export interface BriefSection {
  /** The heading's id on the page. */
  id: string;
  heading: string;
  paragraphs?: string[];
  links?: BriefLink[];
  /** A list of points, each a sentence or two. */
  points?: string[];
}

export interface Brief {
  title: string;
  sections: BriefSection[];
}

let made: Brief | undefined;

/** The brief's words, which the page and the prompt share. */
export function brief(): Brief {
  made ??= {
    title: "Start building",
    sections: [
      {
        id: "what-a-group-is",
        heading: "What is a group?",
        paragraphs: [
          `${site.name} is an open spec for groups on atproto, the network Bluesky runs on. A group is an account of its own, a DID with permissioned spaces under it, so it keeps its name, members and roles in every app that supports the spec.`,
          "A group host does for group accounts what a PDS does for people: it hosts the group's repositories and is the OAuth server for its account. An app acts as the group through an OAuth session for the group account, and the host decides what that session may do from the roles of the person who signed in.",
        ],
      },
      {
        id: "read-first",
        heading: "Read these first",
        links: [
          {
            name: "llms-full.txt",
            href: "/llms-full.txt",
            note: "The spec and every lexicon schema, in one Markdown file.",
          },
          {
            name: "The spec",
            href: PROPOSAL_HREF,
            note: "The full text as a page, with its sections numbered.",
          },
          {
            name: "Its lexicons",
            href: PROPOSAL_LEXICONS_HREF,
            note: `The ${draftLexicons().length} schemas the spec defines, under \`${STANDARD_PREFIX}*\`, one page each.`,
          },
        ],
      },
      {
        id: "builds-on",
        heading: "What it builds on",
        paragraphs: [
          "The spec builds on atproto's OAuth and on spaces, atproto's permissioned data. atproto's own docs cover both.",
        ],
        links: [
          {
            name: "About OAuth",
            href: ATPROTO.oauth,
            note: "atproto's OAuth client libraries for each language, with example apps.",
          },
          {
            name: "Permission requests",
            href: ATPROTO.permissions,
            note: "How an app asks for permissions when it signs someone in. It asks for access to a group account the same way.",
          },
          {
            name: "Permissioned data proposal",
            href: EXTERNAL.spaces,
            note: "The proposal that spaces come from.",
          },
          {
            name: "atproto's docs",
            href: ATPROTO.docs,
            note: "The rest of the protocol.",
          },
        ],
      },
      {
        id: "group-host",
        heading: "A group host to run and build on",
        paragraphs: [
          "group-host is an open source group host that implements the spec, under the MIT or Apache 2.0 license. It's a Rust server over SQLite, with a console where people start and run groups and approve apps, and a command, `atgrp`, that does the same from a terminal. Like the spec, it's in beta.",
          "Read its code to see how a part of the spec works, run it to host groups, or fork it as the start of a host of your own. To try an app against a group host without real accounts, `just dev` runs one on your own machine, with its own PDS, PLC directory and test accounts.",
        ],
        links: [
          {
            name: "group-host",
            href: GROUP_HOST.repo,
            note: "The source, with how to run it locally and how to deploy it.",
          },
          {
            name: "Its example apps",
            href: GROUP_HOST.examples,
            note: "Two small TypeScript apps. One signs in as a group and reads it, the other joins a group for a person.",
          },
          {
            name: "Its API",
            href: GROUP_HOST.api,
            note: "Every HTTP route and XRPC method the host answers, and the errors each returns.",
          },
        ],
      },
      {
        id: "before-code",
        heading: "Before writing code",
        points: [
          "Spaces need the spaces alpha builds of the atproto packages. They're on npm under the `alpha` tag, OAuth clients included.",
          "Apps sign people in with OAuth.",
          "The spec is in beta, so parts of it may still change. Its page says which commit the site's copy is from.",
        ],
      },
      {
        id: "for-agents",
        heading: "For AI agents",
        paragraphs: [
          "Before writing any code, read the spec and its lexicons. llms-full.txt has both in one file. Then ask what the person is making and what a group should be able to do in it. If they already have an app, ask about that first.",
          "Don't ask for their password or an app password, and keep keys out of the chat. When something they want depends on a part of the spec that isn't settled, tell them.",
        ],
      },
    ],
  };
  return made;
}

/** A link's address in full, as the prompt writes it. */
export function fullHref(href: string): string {
  return href.startsWith("/") ? `${site.url}${href}` : href;
}

/**
 * The brief as Markdown: the prompt the page copies, and /prompt.txt. It
 * opens by saying what it is and where the page is, since it's read away
 * from the page.
 */
export function buildPrompt(): string {
  const b = brief();
  const parts = [
    `# ${b.title} with ${site.name}`,
    `A brief for an AI agent helping someone build with ${site.name}. The current version is at ${fullHref(BUILD_HREF)}.`,
  ];
  for (const section of b.sections) {
    parts.push(`## ${section.heading}`);
    for (const p of section.paragraphs ?? []) parts.push(p);
    if (section.links?.length) {
      parts.push(
        section.links.map((l) => `- [${l.name}](${fullHref(l.href)}): ${l.note}`).join("\n"),
      );
    }
    if (section.points?.length) {
      parts.push(section.points.map((p) => `- ${p}`).join("\n"));
    }
  }
  return `${parts.join("\n\n")}\n`;
}
