// Travaux des sections du portfolio (Illustration, Albums jeunesse, Bande dessinée, Peinture)
// gérés depuis l'admin dans la collection Firestore `portfolioWorks`.
import { SECTIONS, type Block, type Fig, type L } from "@/data/portfolio";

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
  subtitleFr?: string;
  subtitleEn?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  coverImage: string;
  images?: string[];
  order?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Garde les travaux des 4 sections du portfolio et les trie par ordre d'affichage
export function trierTravaux(items: PortfolioWork[]): PortfolioWork[] {
  return items
    .filter((w) => isPortfolioWorkSection(w.section))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

// Travaux statiques des sections du portfolio, pour l'import dans Firestore depuis l'admin
// (bande dessinée : un travail par titre ; autres sections : un travail par image).
export function staticPortfolioWorks(): Omit<PortfolioWork, "id">[] {
  const works: Omit<PortfolioWork, "id">[] = [];
  for (const s of SECTIONS) {
    if (!isPortfolioWorkSection(s.id)) continue;
    let ordre = 0;
    const base = () => ({
      section: s.id as PortfolioWorkSection,
      descriptionFr: "",
      descriptionEn: "",
      coverImage: "",
      images: [] as string[],
      order: ordre++,
      status: "published",
    });

    if (s.id === "bd") {
      let courant: Omit<PortfolioWork, "id"> | null = null;
      for (const b of s.blocks) {
        if (b.t === "h3") {
          courant = {
            ...base(),
            titleFr: b.text.fr,
            titleEn: b.text.en,
          };
          works.push(courant);
        } else if (!courant) {
          continue;
        } else if (b.t === "wall" || b.t === "case") {
          const srcs = b.figs.map((f) => f.src);
          if (!courant.coverImage) courant.coverImage = srcs.shift() ?? "";
          courant.images = [...(courant.images ?? []), ...srcs];
          if (b.t === "case") {
            courant.descriptionFr = b.desc.fr;
            courant.descriptionEn = b.desc.en;
          }
        }
      }
    } else {
      for (const b of s.blocks) {
        if (b.t !== "wall" && b.t !== "case") continue;
        for (const f of b.figs) {
          works.push({
            ...base(),
            titleFr: f.caption.fr,
            titleEn: f.caption.en,
            coverImage: f.src,
          });
        }
      }
    }
  }
  return works.filter((w) => w.coverImage);
}

// Transforme les travaux publiés en blocs d'affichage : titre, photo de couverture
// (la fiche s'ouvre au clic avec la série de photos et la description).
export function workBlocks(works: PortfolioWork[]): Block[] {
  const blocks: Block[] = [];
  for (const w of works) {
    const fr = (w.titleFr || "").trim();
    const en = (w.titleEn || "").trim() || fr;
    const title: L = { fr, en };
    const subFr = (w.subtitleFr || "").trim();
    const subEn = (w.subtitleEn || "").trim() || subFr;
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
    blocks.push({
      t: "case",
      desc: { fr: descFr, en: descEn },
      subtitle: subFr ? { fr: subFr, en: subEn } : undefined,
      figs,
    });
  }
  return blocks;
}
