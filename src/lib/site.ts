// Site-wide settings, read at build time.
//
// The name and the domain are each set here once. Neither is final, so
// anything the site says its own name or address with should read these
// rather than spell them out. The tagline is the line that sits beside the
// name in the running head, and the version follows it there, as
// "An open standard, v0.1".
// Leave the version empty to drop it. `about` is the line under the name in
// the foot, which the share picture carries too (src/lib/share.ts).
//
// The version is a draft for Dame. The proposal on tangled has no tags or
// version yet, so the number is the site's to pick until the stewards number
// the standard. 0.1 says it's a first draft that may still change, as Status
// does (/docs/status/).
//
// SITE_URL      the canonical origin. If unset on Vercel, the project's
//               production domain (VERCEL_PROJECT_PRODUCTION_URL, which
//               becomes the domain below once it's attached). Otherwise
//               the launch domain.
// SITE_INDEXABLE  "true" lets search engines index the site. Anything else
//               (including unset) keeps every page noindex and robots.txt
//               closed, which is what preview and staging builds want.

const domain = "atmosphericgroups.org";

// The name the site shows the standard's lexicons under: the domain, reversed
// (docs/lexicons.md). Written out rather than worked out from the domain,
// because the docs link to the lexicon pages by it, so a change here means
// changing those links too.
export const STANDARD_PREFIX = "org.atmosphericgroups.";

export const site = {
  name: "Atmospheric Groups",
  tagline: "An open standard",
  version: "0.1",
  about: "A proposed open standard for groups on atproto.",
  domain,
  description:
    "Atmospheric Groups gives a group a home of its own on the atmosphere, so it keeps its name, members and roles in every app that supports the standard.",
  url: (
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : `https://${domain}`)
  ).replace(/\/$/, ""),
  indexable: process.env.SITE_INDEXABLE === "true",
};
