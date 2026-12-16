import type { Metadata } from "next";
import { Bricolage_Grotesque, Literata } from "next/font/google";
import "./globals.css";

// Titres, marque, interface : une grotesque à fort caractère
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

// Textes de lecture (cartels, descriptions) : une serif de lecture
const literata = Literata({
  subsets: ["latin"],
  variable: "--font-literata",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Musée virtuel ONEMA",
  description: "Parcourez le musée en 3D et découvrez les œuvres exposées.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${bricolage.variable} ${literata.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
