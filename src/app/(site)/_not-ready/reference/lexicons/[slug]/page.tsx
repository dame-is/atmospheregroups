import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LexiconDoc } from "@/components/LexiconDoc";
import { allLexicons, getLexiconBySlug, slugOf } from "@/lib/lexicons";

type Props = { params: Promise<{ slug: string }> };

// One page per schema in lexicons/, built ahead of time. Any other name 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return allLexicons().map((l) => ({ slug: slugOf(l) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lexicon = getLexiconBySlug((await params).slug);
  if (!lexicon) return {};
  return { title: lexicon.id, description: lexicon.description };
}

export default async function LexiconPage({ params }: Props) {
  const lexicon = getLexiconBySlug((await params).slug);
  if (!lexicon) notFound();
  return <LexiconDoc lexicon={lexicon} />;
}
