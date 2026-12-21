import type { Metadata } from "next";
import MuseumScene from "@/components/museum/MuseumScene";
import JsonLd from "@/components/seo/JsonLd";
import {
  MUSEUM_DESCRIPTION,
  MUSEUM_TITLE,
  OG_IMAGE,
  SITE_NAME,
  museumJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: MUSEUM_TITLE,
  description: MUSEUM_DESCRIPTION,
  alternates: {
    canonical: "/museum",
  },
  openGraph: {
    title: `${MUSEUM_TITLE} | ${SITE_NAME}`,
    description: MUSEUM_DESCRIPTION,
    url: "/museum",
    siteName: SITE_NAME,
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${MUSEUM_TITLE} | ${SITE_NAME}`,
    description: MUSEUM_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

export default function MuseumPage() {
  return (
    <>
      <JsonLd data={museumJsonLd()} />
      <MuseumScene />
    </>
  );
}
