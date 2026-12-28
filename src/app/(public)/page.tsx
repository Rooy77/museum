import type { Metadata } from "next";
import PortfolioPage from "@/components/portfolio/PortfolioPage";
import JsonLd from "@/components/seo/JsonLd";
import { getPortfolioPdf } from "@/lib/settings-server";
import { listPortfolioWorks } from "@/lib/portfolio-works-server";
import {
  HOME_DESCRIPTION,
  HOME_KEYWORDS,
  HOME_TITLE,
  OG_IMAGE,
  SITE_NAME,
  homeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  keywords: HOME_KEYWORDS,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

export default async function HomePage() {
  const [pdf, works] = await Promise.all([
    getPortfolioPdf(),
    listPortfolioWorks(),
  ]);
  return (
    <>
      <JsonLd data={homeJsonLd(works)} />
      <PortfolioPage pdfUrl={pdf?.url ?? null} />
    </>
  );
}
