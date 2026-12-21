import { SECTIONS } from "@/data/portfolio";
import type { News, NewsTagKey } from "@/types/news";
import { isNewsTagKey } from "@/types/news";

export type NewsItem = News;
export type { News, NewsTagKey };
export { isNewsTagKey };

// Actualités du portfolio : modèle partagé entre l'admin et le site public
export const NEWS_TAGS: { key: NewsTagKey; label: { fr: string; en: string }; cls: string }[] = [
  { key: "solidarite", label: { fr: "Solidarité", en: "Solidarity" }, cls: "actuTagRose" },
  { key: "livre", label: { fr: "Livre", en: "Books" }, cls: "actuTagSafran" },
  { key: "rencontre", label: { fr: "Rencontre", en: "Talk" }, cls: "actuTagMenthe" },
  { key: "atelier", label: { fr: "Atelier", en: "Workshop" }, cls: "actuTagEmeraude" },
  { key: "live", label: { fr: "Live", en: "Live" }, cls: "actuTagSafran" },
  { key: "dedicace", label: { fr: "Dédicace", en: "Signing" }, cls: "actuTagRose" },
];

// Transforme un titre en identifiant lisible pour une URL
export function slugify(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Transforme un titre en identifiant court et non lisible (haché)
export function hashId(texte: string): string {
  const source = texte.normalize("NFC");
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < source.length; i++) {
    const c = source.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 = (h2 + c * 0x9e3779b9) >>> 0;
    h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

// Actualités statiques du portfolio, avec un identifiant tiré du titre français
export function staticNewsItems(): NewsItem[] {
  const section = SECTIONS.find((s) => s.id === "actualite");
  if (!section) return [];
  const items: NewsItem[] = [];
  for (const b of section.blocks) {
    if (b.t === "h3") {
      items.push({
        id: hashId(b.text.fr),
        title: b.text.fr,
        titleEn: b.text.en,
        status: "published",
      });
    } else if (!items.length) {
      continue;
    } else if (b.t === "p") {
      const it = items[items.length - 1];
      it.description = b.text.fr;
      it.descriptionEn = b.text.en;
    } else if (b.t === "wall") {
      const it = items[items.length - 1];
      if (!it.image && b.figs[0]) it.image = b.figs[0].src;
    } else if (b.t === "video") {
      items[items.length - 1].video = b.src;
    }
  }
  return items;
}
