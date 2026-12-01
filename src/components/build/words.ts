// What the way to Start building says in the phone menu of both running
// heads (StartBuilding.tsx). Get started's card on the landing page has its
// own words, in WAYS in src/components/landing/copy.ts. Kept apart from
// src/content/build.ts, which reads files at build time, so components in
// the browser can read these too.
//
// Until 2026-12-01 these were buttons that copied the agent prompt, called
// Build with your agent. Now they go to the page (BUILD_HREF in
// src/lib/nav.ts), which shows the same words and copies them under its
// title. The landing page's opening had one too that day, until its row of
// buttons became Get started and the opening's control.
export const START_BUILDING = {
  title: "Start building",
  note: "What to read first, and a prompt for your agent",
} as const;
