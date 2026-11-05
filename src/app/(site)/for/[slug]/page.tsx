import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AudiencePage } from "@/components/audience/AudiencePage";
import { AUDIENCES, getAudience } from "@/content/audiences";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return AUDIENCES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const audience = getAudience((await params).slug);
  if (!audience) return {};
  return { title: audience.door.title, description: audience.hero.lede };
}

export default async function Page({ params }: Props) {
  const audience = getAudience((await params).slug);
  if (!audience) notFound();
  return <AudiencePage audience={audience} />;
}
