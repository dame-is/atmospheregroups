// Site-wide settings, read at build time.
//
// SITE_URL      the canonical origin. Defaults to the launch domain.
// SITE_INDEXABLE  "true" lets search engines index the site. Anything else
//               (including unset) keeps every page noindex and robots.txt
//               closed, which is what preview and staging builds want.

export const site = {
  name: "Open Social",
  description: "A proposed standard for groups on atproto.",
  url: (process.env.SITE_URL ?? "https://opensocial.group").replace(/\/$/, ""),
  indexable: process.env.SITE_INDEXABLE === "true",
};
