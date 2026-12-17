import type { Metadata } from "next";
import PortfolioPage from "@/components/portfolio/PortfolioPage";

const description =
  "Portfolio de Plachiki Benali, artiste visuel, auteur de bande dessinée et illustrateur à Goma (RDC).";

export const metadata: Metadata = {
  title: "Plachiki Benali, artiste visuel, auteur et illustrateur",
  description,
  openGraph: {
    title: "Plachiki Benali",
    description,
  },
};

export default function HomePage() {
  return <PortfolioPage />;
}
