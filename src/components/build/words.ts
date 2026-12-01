// The Start building link's words in both phone menus (StartBuilding.tsx), kept out of
// src/content/build.ts, which reads files at build time, so client components can import them.
// The landing page's Get started card has its own words, in WAYS in landing/copy.ts.
export const START_BUILDING = {
  title: "Start building",
  note: "What to read first, and a prompt for your agent",
} as const;
