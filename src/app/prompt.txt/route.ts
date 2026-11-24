import { agentPrompt } from "@/content/prompts";

// The agent quick start that the landing page copies, as a plain file, for a
// browser that won't let the page copy it (src/content/prompts.ts). Built
// once, with the rest of the static site.
export const dynamic = "force-static";

export function GET() {
  return new Response(agentPrompt("start").text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
