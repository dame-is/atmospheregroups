// The docs, in reading order. The sidebar, the links at each page's foot and llms.txt read this
// list, so a page added under src/app/(site)/docs/ goes in here too.
//
// Pages are numbered from this order, part then page (Spaces, first in the second part, is 2.1),
// and a page's headings carry on from its number (2.1.1), in the prose styles and OnThisPage.tsx.
// Adding or moving a page renumbers the ones after it.

export interface DocPage {
  title: string;
  href: string;
  /**
   * The page on docs.opensocial.fyi it was adapted from. Chad Miller wrote those pages, and each
   * adapted page credits him at its foot. A page without `from` is new to this site.
   */
  from?: string;
}

export interface DocSection {
  title: string;
  pages: DocPage[];
}

const OLD = "https://docs.opensocial.fyi/docs";

// Whether the docs are part of the site. While false, the site points people at the spec instead:
// nothing links to the docs, they're noindex and left out of the sitemap and llms.txt, and the
// launch build removes them (scripts/postbuild.mjs). Preview builds keep them.
export const DOCS_SHOWN = false;

// The day the docs were last checked against the spec and the published schemas, shown at each
// page's foot. Change it after such a check, not when a page's wording changes.
export const DOCS_CHECKED = "2026-11-13";

export const DOCS: DocSection[] = [
  {
    title: "Start here",
    pages: [
      { title: "Introduction", href: "/docs/", from: `${OLD}/introduction` },
      { title: "Core concepts", href: "/docs/core-concepts/", from: `${OLD}/core-concepts` },
      { title: "What travels between apps", href: "/docs/what-travels/" },
      { title: "Status", href: "/docs/status/", from: `${OLD}/status` },
    ],
  },
  {
    title: "The standard",
    pages: [
      { title: "Spaces", href: "/docs/spaces/", from: `${OLD}/spaces` },
      {
        title: "Roles and access",
        href: "/docs/roles-and-access/",
        from: `${OLD}/roles-and-access`,
      },
      { title: "Membership", href: "/docs/membership/", from: `${OLD}/membership` },
      {
        title: "Joining and invites",
        href: "/docs/joining-and-invites/",
        from: `${OLD}/joining-and-invites`,
      },
      {
        title: "Writing as the group",
        href: "/docs/writing-as-the-group/",
        from: `${OLD}/writing-as-the-group`,
      },
      {
        title: "Presence and discovery",
        href: "/docs/presence-and-discovery/",
        from: `${OLD}/presence-and-discovery`,
      },
      { title: "Moderation", href: "/docs/moderation/", from: `${OLD}/moderation` },
      { title: "Design posture", href: "/docs/design-posture/", from: `${OLD}/design-posture` },
    ],
  },
  {
    title: "Build an app",
    pages: [
      { title: "How an app talks to a group", href: "/docs/build/", from: `${OLD}/build/overview` },
      { title: "Signing in", href: "/docs/build/sign-in/", from: `${OLD}/build/sign-in` },
      {
        title: "Finding groups",
        href: "/docs/build/finding-groups/",
        from: `${OLD}/build/finding-groups`,
      },
      {
        title: "Reading a space",
        href: "/docs/build/reading-spaces/",
        from: `${OLD}/build/reading-spaces`,
      },
      {
        title: "Calling group methods",
        href: "/docs/build/calling-the-host/",
        from: `${OLD}/build/calling-the-host`,
      },
      { title: "Writing records", href: "/docs/build/writing/", from: `${OLD}/build/writing` },
      {
        title: "Example: a group's events page",
        href: "/docs/build/example-events/",
        from: `${OLD}/build/example-events`,
      },
      {
        title: "Adding groups to an existing app",
        href: "/docs/build/existing-app/",
        from: `${OLD}/build/existing-app`,
      },
      { title: "The works-with badge", href: "/docs/build/badge/" },
    ],
  },
  {
    title: "Reference",
    pages: [
      {
        title: "Spaces and records",
        href: "/docs/reference/records/",
        from: `${OLD}/reference/records`,
      },
      { title: "Actions", href: "/docs/reference/actions/", from: `${OLD}/reference/actions` },
      { title: "Methods", href: "/docs/reference/methods/", from: `${OLD}/reference/methods` },
      {
        title: "Host extensions",
        href: "/docs/reference/extensions/",
        from: `${OLD}/reference/extensions`,
      },
      { title: "All lexicons", href: "/reference/lexicons/" },
      { title: "FAQ", href: "/docs/faq/", from: `${OLD}/faq` },
    ],
  },
];

/** A page with its number: the part's, then its own place in the part. */
export interface NumberedDocPage extends DocPage {
  number: string;
}

export const DOC_PAGES: NumberedDocPage[] = DOCS.flatMap((section, i) =>
  section.pages.map((page, j) => ({ ...page, number: `${i + 1}.${j + 1}` })),
);

/** The page at a path, with the one before and after it in reading order. */
export function findDoc(path: string) {
  const at = path.endsWith("/") ? path : `${path}/`;
  const i = DOC_PAGES.findIndex((p) => p.href === at);
  if (i < 0) return undefined;
  return { page: DOC_PAGES[i], prev: DOC_PAGES[i - 1], next: DOC_PAGES[i + 1] };
}
