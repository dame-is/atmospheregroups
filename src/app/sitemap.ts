import type { MetadataRoute } from "next";
import { DOC_PAGES, DOCS_SHOWN } from "@/content/docs";
import { allLexicons } from "@/lib/lexicons";
import { BUILD_HREF, PUBLISHED_HREF } from "@/lib/nav";
import { draftLexicons, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// The site's own pages. The docs are left out, as they're marked noindex,
// since they aren't part of the launch (docs/hosting.md).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    BUILD_HREF,
    PROPOSAL_HREF,
    PROPOSAL_LEXICONS_HREF,
    PUBLISHED_HREF,
    ...draftLexicons().map((l) => l.href),
    ...(DOCS_SHOWN ? DOC_PAGES.map((p) => p.href) : []),
    ...allLexicons().map((l) => l.href),
  ];
  return [...new Set(paths)].map((path) => ({ url: `${site.url}${path}` }));
}
