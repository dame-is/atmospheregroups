// The site's main sections, used by the running head and the footer.

export const EXTERNAL = {
  // Where the spec is written, on tangled. The site shows a copy of it at
  // /spec/ (src/lib/proposal.ts), from before it moved here from
  // tangled.org/opensocial.group/proposal, which is gone (2026-11-30).
  proposal: "https://tangled.org/atmospheregroups.org/spec",
  // The standard's account on Bluesky. The handle is the account's, set on
  // the network, so it's spelled out here rather than read from site.domain.
  bluesky: "https://bsky.app/profile/atmospheregroups.org",
  // The thread on the Atmosphere community forum that started this site.
  forumThread: "https://discourse.atmosphere.community/t/website-for-opensocial-group/1308",
  // The community standards working group's category on the same forum,
  // where the standard is talked over.
  workingGroup: "https://discourse.atmosphere.community/c/wg/community-standards-wg/46",
  atproto: "https://atproto.com",
  // group-host, an open source group host that implements the spec, under the
  // MIT or Apache 2.0 license. Start building points at it, and the foot's Get
  // started. Dame asked for the GitHub address on 2026-12-01; the repository's
  // own docs name a copy on knotless.dev too.
  groupHost: "https://github.com/bluesky-social/group-host",
  spaces: "https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data",
  // The docs Chad Miller wrote for the reference host, which these docs are
  // adapted from.
  oldDocs: "https://docs.opensocial.fyi",
};

// Where the site shows the spec, and the lexicons it defines. It was at
// /proposal/ until 2026-11-24, when the site started calling it the spec, and
// the old addresses send people on (src/app/proposal/). Kept here rather
// than in src/lib/proposal.ts, which reads files at build time, so pages in
// the browser can link to it too.
export const SPEC_HREF = "/spec/";
export const SPEC_LEXICONS_HREF = "/spec/lexicons/";

// The schemas as the reference host publishes them, which the spec's frame
// lists after its own.
export const PUBLISHED_HREF = "/reference/lexicons/";

// Start building: what to read before building with the standard, and the
// same words as a prompt for an AI agent (src/content/build.ts). Here rather
// than there, which reads files at build time, so the ways to it in the
// browser can link to it.
export const BUILD_HREF = "/build/";

// Where a page's Markdown copy is (src/lib/markdown.ts): its path, which ends
// in a slash, with index.md after it, so /spec/ is also at /spec/index.md.
export function markdownHref(path: string): string {
  return `${path.endsWith("/") ? path : `${path}/`}index.md`;
}

// The spec comes first: it and its lexicons are the place to read what the
// standard is. Its lexicons, and the reference of the published ones, are
// reached through it, as its frame lists them. The docs aren't linked for the
// launch, which leaves them out (docs/hosting.md); the landing page makes the
// case on its own. Discuss is the one link off the site: the working group's
// forum, which opens in a new tab, as every link off the site does
// (src/components/site/NewTab.tsx).
export const MAIN_LINKS = [
  { href: SPEC_HREF, label: "Spec" },
  { href: "/projects/", label: "Projects" },
  { href: EXTERNAL.workingGroup, label: "Discuss" },
];

// The one button in the running head, on a wide screen: it goes to the
// landing page's Get started, with its two ways, reading the spec and
// starting to build. `id` is
// that section's (Ways, in src/components/landing/Parts.tsx), so
// on the landing page it scrolls down to them, and from any other page it
// opens the landing page there.
export const GET_STARTED = { label: "Get started", id: "lo-ways" };
