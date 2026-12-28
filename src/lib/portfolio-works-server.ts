// Lecture des travaux du portfolio côté serveur (llms-full.txt, sitemap éventuel)
import {
  isPortfolioWorkSection,
  type PortfolioWork,
} from "./portfolio-works";

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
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

function docToWork(
  id: string,
  fields: Record<string, FsValue>,
): PortfolioWork | null {
  const section = fsString(fields.section);
  if (!isPortfolioWorkSection(section)) return null;
  const order = fields.order
    ? Number(fields.order.integerValue ?? fields.order.doubleValue ?? 0)
    : undefined;
  return {
    id,
    section,
    titleFr: fsString(fields.titleFr) ?? "",
    titleEn: fsString(fields.titleEn),
    subtitleFr: fsString(fields.subtitleFr),
    subtitleEn: fsString(fields.subtitleEn),
    descriptionFr: fsString(fields.descriptionFr),
    descriptionEn: fsString(fields.descriptionEn),
    coverImage: fsString(fields.coverImage) ?? "",
    images: fsStrings(fields.images),
    order,
    status: fsString(fields.status),
  };
}

// Travaux publiés, triés par ordre d'affichage
export async function listPortfolioWorks(): Promise<PortfolioWork[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return [];
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/portfolioWorks?pageSize=300&key=${apiKey}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      documents?: { name?: string; fields?: Record<string, FsValue> }[];
    };
    return (json.documents ?? [])
      .filter((d) => d.name && d.fields)
      .map((d) => docToWork(d.name!.split("/").pop()!, d.fields!))
      .filter((w): w is PortfolioWork => !!w)
      .filter((w) => (w.status || "published") === "published")
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch {
    return [];
  }
}
