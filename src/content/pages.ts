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
// link previews, and `line` what its picture says under the title, where
// that's something other than the description. All of them are drafts for
// Dame to rewrite (2026-11-30).

import { PUBLISHED_HREF, SPEC_HREF, SPEC_LEXICONS_HREF } from "@/lib/nav";
import { site } from "@/lib/site";

export const PAGES = {
  spec: {
    href: SPEC_HREF,
    title: "The spec",
    // The page's own lede, the spec's first sentence, is its description
    // (specLede in src/lib/proposal.ts). This stands in if the spec ever
    // opens some other way.
    description: `The spec for ${site.name} in full: what a group is, how apps and group hosts work with one, and the lexicons they share.`,
  },
  specLexicons: {
    href: SPEC_LEXICONS_HREF,
    title: "The spec's lexicons",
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
    description: `Apps, group hosts and experiments that use ${site.name}, as examples for anyone who wants to get involved.`,
    line: "Apps, group hosts and experiments that use the standard.",
  },
  // The page for an address with nothing at it (src/app/not-found.tsx).
  missing: {
    title: "Nothing here",
    description: "There's no page at this address.",
  },
} as const;
