import { lexiconMarkdown, markdownResponse } from "@/lib/markdown";
import { draftLexicons, draftSlug, getDraftBySlug } from "@/lib/proposal";

// Each of the spec's lexicons as Markdown, beside its page
// (src/lib/markdown.ts). Any other name 404s.
export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return draftLexicons().map((l) => ({ slug: draftSlug(l) }));
}

export async function GET(_: Request, { params }: Props) {
  const lexicon = getDraftBySlug((await params).slug);
  if (!lexicon) return new Response("No such lexicon", { status: 404 });
  return markdownResponse(await lexiconMarkdown(lexicon));
}
