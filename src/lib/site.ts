// Site-wide settings, read at build time. The name and domain are set here once and aren't final,
// so anything that says the site's own name or address reads them from here.
//
// SITE_URL        the canonical origin. Unset, the domain's www address, which the bare domain
//                 redirects to (docs/hosting.md).
// SITE_INDEXABLE  "true" lets search engines index the site. Anything else, unset included, keeps
//                 every page noindex for preview and staging builds. robots.txt lets crawlers in
//                 either way, so they can read the noindex (src/app/robots.ts).
// VERCEL          "1" on Vercel's own builds. Turns on Vercel Web Analytics, whose script only
//                 Vercel serves, so builds elsewhere leave it out (docs/hosting.md).

const domain = "atmospheregroups.org";

// The standard's lexicon namespace, as the spec names it and lex.atgrp.org publishes it
// (docs/lexicons.md). Written out rather than derived from the domain, because it comes from
// atgrp.org, a second domain the standard's stewards hold.
export const STANDARD_PREFIX = "org.atgrp.";

export const site = {
  name: "Atmosphere Groups",
  /** The line beside the name in the running head. */
  tagline: "Open specification",
  /** Follows the tagline when set, as "Open specification, v0.1". Empty until it's numbered. */
  version: "",
  /**
   * A chip after the tagline on how far along the standard is; empty drops it. "Beta" means ready
   * for production use, with breaking changes still possible.
   */
  stage: "Beta",
  /** The line under the name in the foot, and in the landing page's tab title and share picture. */
  about: "An open spec for groups on atproto.",
  domain,
  /** The sentence that opens llms.txt (src/lib/llms.ts). */
  description:
    "Atmosphere Groups gives a group a home of its own on the Atmosphere, so it keeps its name, members and roles in every app that supports the standard.",
  url: (process.env.SITE_URL ?? `https://www.${domain}`).replace(/\/$/, ""),
  indexable: process.env.SITE_INDEXABLE === "true",
  analytics: process.env.VERCEL === "1",
};
