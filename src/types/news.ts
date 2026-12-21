// Clés des mot-clés d'actualité
export type NewsTagKey =
  | "solidarite"
  | "livre"
  | "rencontre"
  | "atelier"
  | "live"
  | "dedicace";

export function isNewsTagKey(value: string): value is NewsTagKey {
  return (
    value === "solidarite" ||
    value === "livre" ||
    value === "rencontre" ||
    value === "atelier" ||
    value === "live" ||
    value === "dedicace"
  );
}

// Type partagé pour une actualité (document Firestore `news`)
export interface News {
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
  createdAt?: string;
  updatedAt?: string;
}