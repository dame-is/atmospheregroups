// The site's main sections, used by the header and footer.

export const AUDIENCE_LINKS = [
  { href: "/for/friends-and-family/", label: "Friends & family" },
  { href: "/for/organizers/", label: "Organizers" },
  { href: "/for/builders/", label: "Builders" },
];

export const MAIN_LINKS = [
  ...AUDIENCE_LINKS,
  { href: "/projects/", label: "Projects" },
  { href: "/docs/", label: "Docs" },
];

export const EXTERNAL = {
  proposal: "https://tangled.org/opensocial.group/proposal",
  forumThread: "https://discourse.atmosphere.community/t/website-for-opensocial-group/1308",
  atproto: "https://atproto.com",
  // The docs Chad Miller wrote for the reference host. Until this site's own
  // docs are ready, the addresses of its docs, reference, audience and
  // projects pages send people here (src/app/[...notReady]/page.tsx).
  oldDocs: "https://docs.opensocial.fyi",
};
