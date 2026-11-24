// The docs, in reading order. The sidebar, the links at the foot of each
// page and llms.txt all read this list, so a page added under
// src/app/(site)/docs/ goes in here too.
//
// `from` is the page on docs.opensocial.fyi it was adapted from. Those pages
// were written by Chad Miller, and each one credits him at its foot. A page
// without `from` is new to this site.
//
// The docs are numbered the way a spec numbers its sections, from this order:
// the part, then the page, so Spaces, the first page of the second part, is
// 2.1. A page's own sections carry on from its number (2.1.1, 2.1.2), counted
// from its headings (the prose styles and OnThisPage.tsx). Adding or moving a
// page renumbers the ones after it, which is fine while the docs are a draft.

export interface DocPage {
  title: string;
  href: string;
  /** The page on docs.opensocial.fyi it was adapted from. */
  from?: string;
}

export interface DocSection {
  title: string;
  pages: DocPage[];
}

const OLD = "https://docs.opensocial.fyi/docs";

// Whether the docs are part of the site. They aren't for the launch
// (2026-11-24): the site points people at the spec and its lexicons instead.
// While this is false, nothing links to the docs, they're marked noindex and
// left out of the sitemap and llms.txt, and the launch build takes them out
// (scripts/postbuild.mjs). They stay in the repo, and in every preview build,
// for when they come back (docs/hosting.md).
export const DOCS_SHOWN = false;

// The day the docs were last read against the proposal and the published
// schemas. Each page says so at its foot. Change it when they're checked
// again, not when a page's wording changes.
export const DOCS_CHECKED = "2026-11-13";

export const DOCS: DocSection[] = [
  {
    title: "Start here",
    pages: [
      { title: "Introduction", href: "/docs/", from: `${OLD}/introduction` },
      { title: "Quick start with an AI agent", href: "/docs/quick-start/" },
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
