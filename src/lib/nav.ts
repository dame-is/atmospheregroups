// The site's addresses and the places off the site it links to, for the running head, the foot and
// the pages. Client components import it, so it reads no files.

export const EXTERNAL = {
  // Where the spec is written, on tangled. The site shows a copy of it at /spec/.
  proposal: "https://tangled.org/atmospheregroups.org/spec",
  // The standard's account on Bluesky. The handle is set on the network, so it's spelled out here
  // rather than read from site.domain.
  bluesky: "https://bsky.app/profile/atmospheregroups.org",
  // The thread on the Atmosphere community forum that started this site.
  forumThread: "https://discourse.atmosphere.community/t/website-for-opensocial-group/1308",
  // The community standards working group's category on the same forum, where the standard is
  // discussed.
  workingGroup: "https://discourse.atmosphere.community/c/wg/community-standards-wg/46",
  atproto: "https://atproto.com",
  // group-host, an open source group host that implements the spec, under the MIT or Apache 2.0
  // license. Its own docs also name a copy on knotless.dev.
  groupHost: "https://github.com/bluesky-social/group-host",
  spaces: "https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data",
  // The docs Chad Miller wrote for the reference host, which the site's docs are adapted from.
  oldDocs: "https://docs.opensocial.fyi",
};

// Where the site shows the spec and the lexicons it defines. The /proposal/ addresses forward here
// (src/app/proposal/).
export const SPEC_HREF = "/spec/";
export const SPEC_LEXICONS_HREF = "/spec/lexicons/";

// The list of published schemas, which the spec's frame links after the spec's own.
export const PUBLISHED_HREF = "/reference/lexicons/";

// Start building (src/content/build.ts).
export const BUILD_HREF = "/build/";

// Where a page's Markdown copy is (src/lib/markdown.ts): /spec/ has /spec/index.md.
export function markdownHref(path: string): string {
  return `${path.endsWith("/") ? path : `${path}/`}index.md`;
}

// The running head's links. Both lists of lexicons are reached through the spec's frame, and the
// docs aren't linked while DOCS_SHOWN is false. Discuss, the one link off the site, opens in a new
// tab, as every off-site link does (src/components/site/NewTab.tsx).
export const MAIN_LINKS = [
  { href: SPEC_HREF, label: "Spec" },
  { href: "/projects/", label: "Projects" },
  { href: EXTERNAL.workingGroup, label: "Discuss" },
];

// The running head's one button, on a wide screen. `id` is the Ways section's in
// src/components/landing/Parts.tsx, so on the landing page it scrolls there, and from any other
// page it opens the landing page there.
export const GET_STARTED = { label: "Get started", id: "lo-ways" };
