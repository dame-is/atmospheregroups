// What each of the site's own pages is called and says about itself: on the
// page, in its tab, in search results and wherever a link to it is shared
// (src/lib/meta.ts), and in its share picture (src/lib/share/cards.ts). One
// place for each, so they can't fall out of step.
//
// The landing page's words are in src/components/landing/copy.ts, and a
// lexicon's are its schema's own. The docs' pages each carry theirs.
//
// `title` is the page's name. `heading` is what its top line says, where
// that isn't its name. `description` is a sentence for search results and
// link previews. `picture` is what its share picture says in its big
// letters, where that isn't its name or its top line, and `line` what the
// picture says under them, where that's something other than the
// description. They're drafts for Dame to rewrite (2026-11-30), but for the
// directory's lede, Start building's lede and the spec's picture, which are
// Dame's.

import { BUILD_HREF, PUBLISHED_HREF, SPEC_HREF, SPEC_LEXICONS_HREF } from "@/lib/nav";
import { site } from "@/lib/site";

export const PAGES = {
  spec: {
    href: SPEC_HREF,
    title: "The spec",
    // In its picture the whole word, at Dame's ask (2026-11-30), for the
    // spec's picture and its lexicons'. The list of them follows it, below.
    picture: "Specification",
    // The page's own lede, the spec's first sentence, is its description
    // (specLede in src/lib/proposal.ts). This stands in if the spec ever
    // opens some other way.
    description: `The spec for ${site.name} in full: what a group is, how apps and group hosts work with one, and the lexicons they share.`,
  },
  specLexicons: {
    href: SPEC_LEXICONS_HREF,
    title: "The spec's lexicons",
    // A draft, after the spec's own picture, and to pair with the picture
    // of the published ones.
    picture: "Specification lexicons",
    description: `Every schema the spec for ${site.name} defines, one page each, from its repository.`,
    line: "Every schema the spec defines, one page each.",
  },
  published: {
    href: PUBLISHED_HREF,
    title: "Published lexicons",
    description: `Every schema behind ${site.name} and its reference host, one page each, generated from the records they're published as.`,
    line: "Every schema behind the standard and its reference host, one page each.",
  },
  projects: {
    href: "/projects/",
    title: "Projects",
    heading: `Already using ${site.name}`,
    // The page's lede, which is Dame's (2026-11-30), and its first sentence.
    description: `A selection of high quality apps, experiences, and projects that support the specification. Build something for ${site.name} for a chance to appear here.`,
    line: "A selection of high quality apps, experiences, and projects that support the specification.",
  },
  // What to read before building, and the prompt for an agent
  // (src/content/build.ts). Its title is the brief's own. The page's lede,
  // which is Dame's (2026-12-01), is its description, as the directory's is,
  // and its picture says what's on the page. Until 2026-12-01 both said to
  // paste one prompt into an AI app, from when the page was a button that
  // copied a prompt, since the lede was written into the page and not here.
  build: {
    href: BUILD_HREF,
    title: "Start building",
    description:
      "Whether you're a seasoned developer or brand new to making software, this page has you covered. Copy it for an AI agent in one click, or read it yourself.",
    // A draft for Dame, after the page's parts.
    line: "What a group is, what to read first and what to know before writing code, for you or your AI agent.",
  },
  // The page for an address with nothing at it (src/app/not-found.tsx).
  missing: {
    title: "Nothing here",
    description: "There's no page at this address.",
  },
} as const;
