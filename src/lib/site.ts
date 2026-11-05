// Site-wide settings, read at build time.
//
// SITE_URL      the canonical origin. If unset on Vercel, the project's
//               production domain (VERCEL_PROJECT_PRODUCTION_URL, which
//               becomes opensocial.group once that domain is attached).
//               Otherwise the launch domain.
// SITE_INDEXABLE  "true" lets search engines index the site. Anything else
//               (including unset) keeps every page noindex and robots.txt
//               closed, which is what preview and staging builds want.

export const site = {
  name: "Open Social",
  description:
    "Open Social gives a group a home of its own on the atmosphere, so it keeps its name, members and roles in every app that supports the standard.",
  url: (
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://opensocial.group")
  ).replace(/\/$/, ""),
  indexable: process.env.SITE_INDEXABLE === "true",
};
