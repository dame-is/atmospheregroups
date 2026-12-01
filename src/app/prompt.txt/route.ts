import { buildPrompt } from "@/content/build";

// Start building's prompt as plain text, the same Markdown its copy button copies. The page links
// to it for browsers that won't copy and for anyone who'd rather fetch it.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildPrompt(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
