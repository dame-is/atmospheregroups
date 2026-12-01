import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// The site builds to plain static files in out/, so any static host can serve it. That rules out
// server-only Next features (middleware, ISR, server actions, the image optimizer); see
// docs/hosting.md before adding one.
//
// Vercel sets NEXT_DEPLOYMENT_ID, and with it Next expects a header on every page's data that only
// a Next server sends, so on a static host every link would load a whole new page. Without it,
// Next checks the build ID in the data instead, which still catches a tab left open across a
// deploy. Setting `deploymentId` can't replace this: on Vercel, Next stops the build when the two
// disagree.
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

// Plugins are named as strings, with plain JSON options, so they work under Turbopack. Code is
// highlighted at build time in a light and a dark theme, and
// src/components/docs/prose.module.css picks between them.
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
