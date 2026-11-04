import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// The site builds to plain static files in out/, so any static host can serve
// it: Vercel today, Cloudflare or anywhere else later. That rules out
// server-only Next features (middleware, ISR, server actions, the image
// optimizer). See docs/hosting.md before adding one.
const nextConfig: NextConfig = {
  output: "export",
  // Every page becomes dir/index.html, which static hosts all serve the same way.
  trailingSlash: true,
  images: { unoptimized: true },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
};

// Plugins are named as strings so they work under Turbopack.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: ["rehype-slug"],
  },
});

export default withMDX(nextConfig);
