// Site-wide settings, read at build time.
//
// The name and the domain are each set here once. Neither is final, so
// anything the site says its own name or address with should read these
// rather than spell them out. The tagline is the line that sits beside the
// name in the running head. A version, if set, follows it there, as
// "Open specification, v0.1". It's empty for now, at Dame's ask (2026-11-24),
// until the stewards number the standard. `stage` is a small chip after the
// tagline that says how far along the standard is ("Beta", as the working
// group agreed on 2026-11-24: ready for production use, with breaking changes
// still possible). Leave it empty to drop the chip. The tagline said "An open
// standard" until 2026-11-24, when the site started calling it a spec, then
// "An open spec" until 2026-11-25, when Dame asked for "Open specification".
// `about` is the line under
// the name in the foot, which the landing page's title and its share picture
// carry too (src/app/layout.tsx, src/lib/share/cards.ts). `description` is
// the sentence that opens llms.txt (src/lib/llms.ts). Until 2026-11-30 it was
// every page's description as well; the pages now say their own
// (src/lib/meta.ts), and the landing page's is its own opening line.
//
// SITE_URL      the canonical origin. If unset on Vercel, the project's
//               production domain (VERCEL_PROJECT_PRODUCTION_URL, which
//               becomes the domain below once it's attached). Otherwise
//               the launch domain.
// SITE_INDEXABLE  "true" lets search engines index the site. Anything else
//               (including unset) keeps every page noindex and robots.txt
//               closed, which is what preview and staging builds want.
// VERCEL        set to "1" by Vercel on its own builds, and never by us. It
//               turns on Vercel Web Analytics, whose script only Vercel
//               serves, so a build anywhere else leaves it out
//               (docs/hosting.md).

const domain = "atmospheregroups.org";

// The standard's lexicons are named under this, as the spec names them and
// lex.atgrp.org publishes them (docs/lexicons.md). It was the site's own
// org.atmospheregroups. until 2026-11-30, when the site took the published
// names. Written out rather than worked out from the domain, because it
// isn't the domain: atgrp.org is a second one the standard's stewards hold.
export const STANDARD_PREFIX = "org.atgrp.";

export const site = {
  name: "Atmosphere Groups",
  tagline: "Open specification",
  version: "",
  stage: "Beta",
  about: "An open spec for groups on atproto.",
  domain,
  description:
    "Atmosphere Groups gives a group a home of its own on the atmosphere, so it keeps its name, members and roles in every app that supports the standard.",
  url: (
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : `https://${domain}`)
  ).replace(/\/$/, ""),
  indexable: process.env.SITE_INDEXABLE === "true",
  analytics: process.env.VERCEL === "1",
};
