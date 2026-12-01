import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// The site builds to plain static files in out/, so any static host can serve
// it: Vercel today, Cloudflare or anywhere else later. That rules out
// server-only Next features (middleware, ISR, server actions, the image
// optimizer). See docs/hosting.md before adding one.
//
// No deployment ID. Vercel sets NEXT_DEPLOYMENT_ID for its builds, and with it
// Next expects a header on every page's data that only a Next server sends. A
// static host can't, so every link would load a whole new page. Without the
// ID, Next checks the build ID written into the data instead, which still
// catches a tab left open across a deploy. Setting `deploymentId` here can't
// stand in for this: on Vercel, Next stops the build when it disagrees with
// the variable.
delete process.env.NEXT_DEPLOYMENT_ID;

const nextConfig: NextConfig = {
  output: "export",
  // Every page becomes dir/index.html, which static hosts all serve the same way.
  trailingSlash: true,
  images: { unoptimized: true },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // Keeps the landing page's CSS out of the stylesheets the reading pages load.
  experimental: { cssChunking: "graph" },
};

// Plugins are named as strings, with plain JSON options, so they work under
// Turbopack. Code is highlighted at build time in two themes, one for the day
// and one for the night; the docs' styles pick between them
// (src/components/docs/docs.module.css).
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: [
      "rehype-slug",
      [
        "@shikijs/rehype",
        { themes: { light: "vitesse-light", dark: "vitesse-dark" }, defaultColor: false },
      ],
    ],
  },
});

export default withMDX(nextConfig);
