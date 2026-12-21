import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import JsonLd from "@/components/seo/JsonLd";
import {
  KEYWORDS,
  OG_IMAGE,
  PERSON_NAME,
  SITE_NAME,
  SITE_URL,
  personJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import "./globals.css";

const aminute = localFont({
  src: "./fonts/Aminute.ttf",
  variable: "--font-aminute",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const defaultDescription =
  "Explorez Plachiki Museum, un musée virtuel immersif en 3D. Découvrez les œuvres et les collections. Explore Plachiki Museum, an immersive 3D virtual museum.";

const googleVerification =
  process.env.GOOGLE_SITE_VERIFICATION ||
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Plachiki Museum | Musée virtuel",
    template: "%s | Plachiki Museum",
  },

  description: defaultDescription,

  keywords: KEYWORDS,

  applicationName: SITE_NAME,

  authors: [
    { name: PERSON_NAME, url: `${SITE_URL}/` },
  ],
  creator: PERSON_NAME,
  publisher: PERSON_NAME,
  category: "Art",
  generator: "Next.js",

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

  // Code de vérification Google Search Console (variable d'environnement Vercel)
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),

  openGraph: {
    title: "Plachiki Museum | Musée virtuel en 3D",
    description: defaultDescription,
    url: "/",
    siteName: SITE_NAME,
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    type: "website",
    images: [OG_IMAGE],
  },

  twitter: {
    card: "summary_large_image",
    title: "Plachiki Museum | Virtual Museum",
    description:
      "Explore Plachiki Museum, discover artworks and collections in an immersive 3D virtual museum.",
    images: [OG_IMAGE.url],
  },

  icons: {
    icon: [
      {
        url: "/icons/icon-light.svg",
        media: "(prefers-color-scheme: light)",
        type: "image/svg+xml",
      },
      {
        url: "/icons/icon-dark.svg",
        media: "(prefers-color-scheme: dark)",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d3b32",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={aminute.variable}>
      <body className="antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [websiteJsonLd(), personJsonLd()],
          }}
        />
        {children}
      </body>
    </html>
  );
}
