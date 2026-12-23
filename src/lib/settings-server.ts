// Réglages publics lus côté serveur (REST Firestore), comme les actualités
export type PortfolioPdf = { url: string; fileName?: string };

type FsValue = { stringValue?: string };

function fsString(v?: FsValue): string | undefined {
  return typeof v?.stringValue === "string" ? v.stringValue : undefined;
}

// PDF du portfolio publié depuis l'admin (collection settings, document portfolio)
export async function getPortfolioPdf(): Promise<PortfolioPdf | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return null;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/settings/portfolio?key=${apiKey}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { fields?: Record<string, FsValue> };
    const pdfUrl = fsString(json.fields?.pdfUrl);
    if (!pdfUrl) return null;
    return { url: pdfUrl, fileName: fsString(json.fields?.fileName) };
  } catch {
    return null;
  }
}
