// What the buttons that copy the agent quick start say, wherever they are.
// The copy icon beside the name says what the button does, so the name
// doesn't; a screen reader, which doesn't get the icon, hears COPY instead.
// Kept apart from src/content/prompts.ts, which reads files at build time,
// so the buttons in the browser can read these too.
export const NAME = "Agent quick start";
export const COPY = "Copy agent quick start";
