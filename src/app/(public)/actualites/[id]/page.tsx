import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PortfolioPage from "@/components/portfolio/PortfolioPage";
import { getNewsItem } from "@/lib/news-server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const actu = await getNewsItem(id);
  if (!actu) {
    notFound();
  }
  const titre = actu.title;
  const desc = actu.description || actu.descriptionEn || undefined;
  const image = actu.image || actu.images?.[0];
  const ogTitle = `${titre} — Plachiki Benali`;
  return {
    title: titre,
    description: desc,
    alternates: { canonical: `/actualites/${encodeURIComponent(actu.id)}` },
    openGraph: {
      title: ogTitle,
      description: desc,
      url: `/actualites/${encodeURIComponent(actu.id)}`,
      type: "article",
      images: image ? [{ url: image, alt: titre }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: desc,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ActualitePage({ params }: Props) {
  const { id } = await params;
  const actu = await getNewsItem(id);
  if (!actu) {
    notFound();
  }
  return <PortfolioPage actuId={actu.id} />;
}
