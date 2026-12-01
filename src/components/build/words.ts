// What the ways to Start building say: the phone menu in both running heads,
// and the landing page's opening (Get started's card has its own words, in
// WAYS in src/components/landing/copy.ts). Kept apart from
// src/content/build.ts, which reads files at build time, so components in
// the browser can read these too.
//
// Until 2026-12-01 these were buttons that copied the agent prompt, called
// Build with your agent. Now they go to the page (BUILD_HREF in
// src/lib/nav.ts), which shows the same words and copies them under its
// title.
export const START_BUILDING = {
  title: "Start building",
  note: "What to read first, and a prompt for your agent",
  // In the landing page's opening, on phones narrower than 360px.
  short: "Build",
} as const;
