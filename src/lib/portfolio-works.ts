// Travaux des sections du portfolio (Illustration, Albums jeunesse, Bande dessinée, Peinture)
// gérés depuis l'admin dans la collection Firestore `portfolioWorks`.
import type { Block, Fig, L } from "@/data/portfolio";

export const PORTFOLIO_WORK_SECTIONS = [
  { id: "illustration", label: { fr: "Illustration", en: "Illustration" } },
  { id: "jeunesse", label: { fr: "Albums jeunesse", en: "Children’s books" } },
  { id: "bd", label: { fr: "Bande dessinée", en: "Comics" } },
  { id: "peinture", label: { fr: "Peinture et fresque", en: "Painting & murals" } },
] as const;

export type PortfolioWorkSection =
  (typeof PORTFOLIO_WORK_SECTIONS)[number]["id"];

export function isPortfolioWorkSection(
  value: unknown,
): value is PortfolioWorkSection {
  return PORTFOLIO_WORK_SECTIONS.some((s) => s.id === value);
}

export interface PortfolioWork {
  id: string;
  section: PortfolioWorkSection;
  titleFr: string;
  titleEn?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  coverImage: string;
  images?: string[];
  order?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Transforme les travaux publiés en blocs d'affichage : titre, photo de couverture
// (la fiche s'ouvre au clic avec la série de photos et la description).
export function workBlocks(works: PortfolioWork[]): Block[] {
  const blocks: Block[] = [];
  for (const w of works) {
    const fr = (w.titleFr || "").trim();
    const en = (w.titleEn || "").trim() || fr;
    const title: L = { fr, en };
    const descFr = (w.descriptionFr || "").trim();
    const descEn = (w.descriptionEn || "").trim() || descFr;
    const srcs = [w.coverImage, ...(w.images || [])].filter(Boolean);
    const figs: Fig[] = Array.from(new Set(srcs)).map((src, i) => ({
      src,
      w: 1200,
      h: 800,
      alt: i === 0 ? fr : `${fr} ${i + 1}`,
      caption: title,
    }));
    if (!figs.length) continue;
    blocks.push({ t: "h3", text: title });
    blocks.push({ t: "case", desc: { fr: descFr, en: descEn }, figs });
  }
  return blocks;
}
