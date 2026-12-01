import { buildPrompt } from "@/content/build";

// Start building's prompt as a plain text file (src/content/build.ts): the
// page's words as Markdown, which its button copies. The page links to it,
// for a browser that won't copy and for anyone who'd rather fetch it. Built
// once, with the rest of the static site.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildPrompt(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
