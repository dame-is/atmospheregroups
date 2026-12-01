import { allLexicons, getLexiconBySlug, slugOf } from "@/lib/lexicons";
import { lexiconMarkdown, markdownResponse } from "@/lib/markdown";

// Each published lexicon as Markdown, beside its page (src/lib/markdown.ts).
// Any other name 404s.
export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allLexicons().map((l) => ({ slug: slugOf(l) }));
}

export async function GET(_: Request, { params }: Props) {
  const lexicon = getLexiconBySlug((await params).slug);
  if (!lexicon) return new Response("No such lexicon", { status: 404 });
  return markdownResponse(await lexiconMarkdown(lexicon));
}
