// The site's main sections, used by the running head and the footer.

export const EXTERNAL = {
  proposal: "https://tangled.org/opensocial.group/proposal",
  // The thread on the atmosphere community forum that started this site.
  forumThread: "https://discourse.atmosphere.community/t/website-for-opensocial-group/1308",
  // The community standards working group's category on the same forum,
  // where the standard is talked over.
  workingGroup: "https://discourse.atmosphere.community/c/wg/community-standards-wg/46",
  atproto: "https://atproto.com",
  spaces: "https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data",
  // The docs Chad Miller wrote for the reference host, which these docs are
  // adapted from.
  oldDocs: "https://docs.opensocial.fyi",
};

// The lexicons are part of the docs (their pages sit in the docs' frame), so
// the head links to them only through Docs. The pages for app makers and
// community organizers aren't linked for the launch, which leaves them out
// (docs/hosting.md); the landing page makes the case on its own. Discuss is
// the one link off the site: the working group's forum.
export const MAIN_LINKS = [
  { href: "/docs/", label: "Docs" },
  { href: "/projects/", label: "Projects" },
  { href: EXTERNAL.workingGroup, label: "Discuss" },
];

// The one button in the running head, on a wide screen: it goes to the
// landing page's two doors, the agent quick start and the docs. `id` is
// that section's (Ways, in src/components/directions/liftoff/Parts.tsx), so
// on the landing page it scrolls down to them, and from any other page it
// opens the landing page there.
export const GET_STARTED = { label: "Get started", id: "lo-ways" };

// The first pass at a landing page keeps the header and footer it had, with
// a door for each of its three audiences (src/app/first-pass/).
export const FIRST_PASS_AUDIENCES = [
  { href: "/friends/", label: "Friends & family" },
  { href: "/organizers/", label: "Organizers" },
  { href: "/makers/", label: "Builders" },
];

export const FIRST_PASS_LINKS = [
  ...FIRST_PASS_AUDIENCES,
  { href: "/projects/", label: "Projects" },
  { href: "/docs/", label: "Docs" },
];
