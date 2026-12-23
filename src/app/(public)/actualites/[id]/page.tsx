import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PortfolioPage from "@/components/portfolio/PortfolioPage";
import JsonLd from "@/components/seo/JsonLd";
import { getNewsItem } from "@/lib/news-server";
import { getPortfolioPdf } from "@/lib/settings-server";
import {
  OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
  newsJsonLd,
  tagLabel,
} from "@/lib/seo";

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
  const canonical = `/actualites/${encodeURIComponent(actu.id)}`;
  const tag = tagLabel(actu);
  return {
    title: titre,
    description: desc,
    keywords: [
      titre,
      "Plachiki Benali",
      "Plachiki",
      "actualité",
      ...(tag ? [tag] : []),
    ],
    alternates: { canonical },
    authors: [{ name: "Plachiki Benali", url: "/" }],
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: ogTitle,
      description: desc,
      url: canonical,
      siteName: SITE_NAME,
      locale: "fr_FR",
      type: "article",
      ...(actu.createdAt ? { publishedTime: actu.createdAt } : {}),
      ...(actu.updatedAt || actu.createdAt
        ? { modifiedTime: actu.updatedAt || actu.createdAt }
        : {}),
      images: image
        ? [{ url: image, alt: titre }]
        : [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: desc,
      images: image ? [image] : [OG_IMAGE.url],
    },
  };
}

export default async function ActualitePage({ params }: Props) {
  const { id } = await params;
  const actu = await getNewsItem(id);
  if (!actu) {
    notFound();
  }
  const url = absoluteUrl(`/actualites/${encodeURIComponent(actu.id)}`);
  const pdf = await getPortfolioPdf();
  return (
    <>
      <JsonLd data={newsJsonLd(actu, url)} />
      <PortfolioPage actuId={actu.id} pdfUrl={pdf?.url ?? null} />
    </>
  );
}
