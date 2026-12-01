import { llmsText } from "@/lib/llms";

// The spec, and the docs when DOCS_SHOWN is true, as one Markdown file for agents.
export const dynamic = "force-static";

export async function GET() {
  return new Response(await llmsText({ full: false }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
