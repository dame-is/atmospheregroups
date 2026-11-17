// The site's main sections, used by the running head and the footer.

// The two ways in, app makers first, as on the landing page's doors.
export const WAY_LINKS = [
  { href: "/makers/", label: "App makers" },
  { href: "/organizers/", label: "Organizers" },
];

// The lexicons are part of the docs (their pages sit in the docs' frame), so
// the head links to them only through Docs.
export const MAIN_LINKS = [
  ...WAY_LINKS,
  { href: "/docs/", label: "Docs" },
  { href: "/projects/", label: "Projects" },
];

export const EXTERNAL = {
  proposal: "https://tangled.org/opensocial.group/proposal",
  forumThread: "https://discourse.atmosphere.community/t/website-for-opensocial-group/1308",
  atproto: "https://atproto.com",
  spaces: "https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data",
  // The docs Chad Miller wrote for the reference host, which these docs are
  // adapted from.
  oldDocs: "https://docs.opensocial.fyi",
};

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
