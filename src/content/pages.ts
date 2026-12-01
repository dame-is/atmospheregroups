// What each of the site's own pages is called and says about itself: on the page, in its tab, in
// search results and link previews (src/lib/meta.ts), and in its share picture
// (src/lib/share/cards.ts). The landing page's words are in copy.ts; a lexicon's are its schema's.
//
// `title` is the page's name and `heading` its top line, where that differs. `description` is for
// search results and link previews. `picture` is the share picture's big letters, where they differ
// from the name or top line, and `line` the sentence under them, where it isn't the description.

import { BUILD_HREF, PUBLISHED_HREF, SPEC_HREF, SPEC_LEXICONS_HREF } from "@/lib/nav";
import { site } from "@/lib/site";

export const PAGES = {
  spec: {
    href: SPEC_HREF,
    title: "The spec",
    // The word in full, as in specLexicons.picture below.
    picture: "Specification",
    // The page's description is the spec's first sentence (specLede in src/lib/proposal.ts). This
    // stands in if the spec opens some other way.
    description: `The spec for ${site.name} in full: what a group is, how apps and group hosts work with one, and the lexicons they share.`,
  },
  specLexicons: {
    href: SPEC_LEXICONS_HREF,
    title: "The spec's lexicons",
    // Matches the spec's picture, and pairs with the published lexicons' title.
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
    // `description` is the page's lede, and `line` its first sentence.
    description: `A selection of high quality apps, experiences, and projects that support the specification. Build something for ${site.name} for a chance to appear here.`,
    line: "A selection of high quality apps, experiences, and projects that support the specification.",
  },
  // Start building (src/content/build.ts), titled as brief() is. The description is the page's
  // lede, and its share picture's line is WAYS.build.line in src/components/landing/copy.ts.
  build: {
    href: BUILD_HREF,
    title: "Start building",
    description:
      "Whether you're a seasoned developer or brand new to making software, this page has you covered. Copy it for an AI agent in one click, or read it yourself.",
  },
  // The page for an address with nothing at it (src/app/not-found.tsx).
  missing: {
    title: "Nothing here",
    description: "There's no page at this address.",
  },
} as const;
