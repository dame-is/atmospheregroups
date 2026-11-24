import type { MetadataRoute } from "next";
import { DOC_PAGES } from "@/content/docs";
import { allLexicons } from "@/lib/lexicons";
import { draftLexicons, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// The site's own pages. The directions and the first pass are kept for
// reference and left out, as they're marked noindex, and so are the audience
// pages, which aren't part of the launch (docs/hosting.md).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    PROPOSAL_HREF,
    PROPOSAL_LEXICONS_HREF,
    ...draftLexicons().map((l) => l.href),
    ...DOC_PAGES.map((p) => p.href),
    ...allLexicons().map((l) => l.href),
  ];
  return [...new Set(paths)].map((path) => ({ url: `${site.url}${path}` }));
}
