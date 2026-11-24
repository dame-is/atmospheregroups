// What the buttons that copy the agent quick start say, wherever they are.
// Until 2026-11-24 its name was "Agent quick start"; the landing page calls
// it Build with your agent now, so the menu does too.
// The copy icon beside the name says what the button does, so the name
// doesn't; a screen reader, which doesn't get the icon, hears COPY instead.
// Kept apart from src/content/prompts.ts, which reads files at build time,
// so the buttons in the browser can read these too.
export const NAME = "Build with your agent";
export const COPY = "Copy a prompt to build with your agent";
