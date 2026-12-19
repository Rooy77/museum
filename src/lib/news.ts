// Actualités du portfolio : modèle partagé entre l'admin et le site public
export type NewsTagKey =
  | "solidarite"
  | "livre"
  | "rencontre"
  | "atelier"
  | "live"
  | "dedicace";

export const NEWS_TAGS: { key: NewsTagKey; label: { fr: string; en: string }; cls: string }[] = [
  { key: "solidarite", label: { fr: "Solidarité", en: "Solidarity" }, cls: "actuTagRose" },
  { key: "livre", label: { fr: "Livre", en: "Books" }, cls: "actuTagSafran" },
  { key: "rencontre", label: { fr: "Rencontre", en: "Talk" }, cls: "actuTagMenthe" },
  { key: "atelier", label: { fr: "Atelier", en: "Workshop" }, cls: "actuTagEmeraude" },
  { key: "live", label: { fr: "Live", en: "Live" }, cls: "actuTagSafran" },
  { key: "dedicace", label: { fr: "Dédicace", en: "Signing" }, cls: "actuTagRose" },
];

export interface NewsItem {
  id: string;
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  tag?: NewsTagKey;
  image?: string;
  images?: string[];
  video?: string;
  order?: number;
  status?: string;
}
