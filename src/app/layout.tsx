import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Police unique du site et de l'admin : Aminute (fichier local)
const aminute = localFont({
  src: "./fonts/Aminute.ttf",
  variable: "--font-aminute",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Musée virtuel ONEMA",
  description: "Explorez le musée en 3D et découvrez les œuvres exposées.",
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
