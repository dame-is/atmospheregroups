import type { MetadataRoute } from "next";
import { allLexicons } from "@/lib/lexicons";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/reference/lexicons/", ...allLexicons().map((l) => l.href)];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
