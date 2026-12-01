import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingShell } from "@/components/MarketingShell";
import { NichePageView } from "@/components/NichePageView";
import { getNiche, NICHES } from "@/content/niches";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

const SEO_BY_SLUG: Record<string, (typeof PAGE_SEO)[keyof typeof PAGE_SEO]> = {
  uslugi: PAGE_SEO.nicheUslugi,
  medicina: PAGE_SEO.nicheMedicina,
  remont: PAGE_SEO.nicheRemont,
  b2b: PAGE_SEO.nicheB2b,
  sertifikaciya: PAGE_SEO.nicheSert,
};

export function generateStaticParams() {
  return NICHES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const seo = SEO_BY_SLUG[slug];
  if (!seo) return {};
  return pageMetadata(seo);
}

export default async function NicheRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const niche = getNiche(slug);
  if (!niche) notFound();

  return (
    <MarketingShell>
      <main id="main">
        <NichePageView niche={niche} />
      </main>
    </MarketingShell>
  );
}
