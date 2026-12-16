import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Musée virtuel Plachiki",
  description: "Explorez le musée en 3D et découvrez les œuvres exposées.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
