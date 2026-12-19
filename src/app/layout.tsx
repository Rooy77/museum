
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const aminute = localFont({
  src: "./fonts/Aminute.ttf",
  variable: "--font-aminute",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://plachikimuseum.vercel.app/"),

  title: {
    default: "Plachiki Museum | Musée virtuel",
    template: "%s | Plachiki Museum",
  },

  description:
    "Explorez Plachiki Museum, un musée virtuel immersif en 3D. Découvrez les œuvres et les collections. Explore Plachiki Museum, an immersive 3D virtual museum.",

  applicationName: "Plachiki Museum",

  openGraph: {
    title: "Plachiki Museum | Musée virtuel en 3D",
    description:
      "Découvrez Plachiki Museum, explorez les collections et les œuvres dans un univers immersif en 3D. Discover our collections in an immersive 3D experience.",
    url: "/",
    siteName: "Plachiki Museum",
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    type: "website",
    images: [
      {
        url: "/images/museum-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Plachiki Museum - Musée virtuel en 3D",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Plachiki Museum | Virtual Museum",
    description:
      "Explore Plachiki Museum, discover artworks and collections in an immersive 3D virtual museum.",
    images: ["/images/museum-preview.jpg"],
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={aminute.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
