// Lecture d'une actualité côté serveur : sert à créer l'aperçu du lien partagé
import { SECTIONS } from "@/data/portfolio";
import { hashId, type NewsItem } from "./news";

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  arrayValue?: { values?: FsValue[] };
};

function fsString(v?: FsValue): string | undefined {
  return typeof v?.stringValue === "string" ? v.stringValue : undefined;
}

function fsStrings(v?: FsValue): string[] | undefined {
  return v?.arrayValue?.values
    ?.map((x) => x.stringValue)
    .filter((x): x is string => typeof x === "string");
}

function fsDate(v?: FsValue): string | undefined {
  if (typeof v?.timestampValue !== "string") return undefined;
  const d = new Date(v.timestampValue);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

// Lit un document Firestore au format REST
function docToNews(id: string, fields: Record<string, FsValue>): NewsItem {
  const order = fields.order
    ? Number(fields.order.integerValue ?? fields.order.doubleValue ?? 0)
    : undefined;
  return {
    id,
    title: fsString(fields.title) ?? "",
    titleEn: fsString(fields.titleEn),
    description: fsString(fields.description),
    descriptionEn: fsString(fields.descriptionEn),
    tag: fsString(fields.tag) as NewsItem["tag"],
    image: fsString(fields.image),
    images: fsStrings(fields.images),
    video: fsString(fields.video),
    order,
    status: fsString(fields.status),
    createdAt: fsDate(fields.createdAt),
    updatedAt: fsDate(fields.updatedAt),
  };
}

async function fetchFirestoreNews(id: string): Promise<NewsItem | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return null;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/news/${encodeURIComponent(id)}?key=${apiKey}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { fields?: Record<string, FsValue> };
    if (!json?.fields) return null;
    const item = docToNews(id, json.fields);
    if ((item.status || "published") !== "published") return null;
    return item;
  } catch {
    return null;
  }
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

// Liste des actualités publiées (sitemap, llms.txt) : Firestore d'abord, puis statiques
export async function listNewsItems(): Promise<NewsItem[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (projectId && apiKey) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/news?pageSize=200&key=${apiKey}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as {
          documents?: { name?: string; fields?: Record<string, FsValue> }[];
        };
        const items = (json.documents ?? [])
          .filter((d) => d.name && d.fields)
          .map((d) => docToNews(d.name!.split("/").pop()!, d.fields!))
          .filter((n) => (n.status || "published") === "published");
        if (items.length) {
          return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        }
      }
    } catch {
      // Repli sur les actualités statiques
    }
  }
  return staticNewsItems();
}

// Cherche une actualité publiée par son identifiant (Firestore d'abord, puis statique)
export async function getNewsItem(id: string): Promise<NewsItem | null> {
  const fromDb = await fetchFirestoreNews(id);
  if (fromDb) return fromDb;
  return staticNewsItems().find((n) => n.id === id) ?? null;
}
