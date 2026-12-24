// Téléchargement du PDF du portfolio : URL Cloudinary avec le drapeau fl_attachment.
// La redirection évite de faire passer le fichier (jusqu'à 10 Mo) par une fonction Vercel.
export const DEFAULT_PDF_NAME = "Portfolio-Plachiki-Benali";

// Dossier Cloudinary réservé au PDF du portfolio (un seul fichier à la fois).
const PORTFOLIO_FOLDER = "onema-museum/documents/";

// Nom accepté par Cloudinary pour fl_attachment : lettres, chiffres, _ - espaces et !
export function cloudinaryPdfName(fileName?: string): string {
  const base = (fileName || DEFAULT_PDF_NAME)
    .replace(/\.pdf$/i, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9_! -]+/g, "-")
    .replace(/\s+/g, " ")
    .replace(/-+/g, "-")
    .replace(/^[- ]+|[- ]+$/g, "");
  return base || DEFAULT_PDF_NAME;
}

export function cloudinaryDownloadUrl(
  url: string,
  fileName?: string
): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    if (!/^\/[^/]+\/(raw|image|video)\/upload\//.test(parsed.pathname)) {
      return null;
    }
    if (/\/upload\/fl_attachment/.test(parsed.pathname)) return url;
    const flag = `fl_attachment:${encodeURIComponent(cloudinaryPdfName(fileName))}`;
    const pathname = parsed.pathname.replace("/upload/", `/upload/${flag}/`);
    return `${parsed.origin}${pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

// Identifiant Cloudinary (public_id) d'un PDF du portfolio, pour le supprimer.
// Renvoie null si l'URL n'est pas un fichier brut Cloudinary du dossier documents.
export function cloudinaryPdfPublicId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 5 || parts[1] !== "raw" || parts[2] !== "upload") {
      return null;
    }
    const publicId = parts
      .slice(3)
      .filter((p) => !/^v\d+$/.test(p) && !p.startsWith("fl_attachment"))
      .map((p) => decodeURIComponent(p))
      .join("/");
    return publicId.startsWith(PORTFOLIO_FOLDER) ? publicId : null;
  } catch {
    return null;
  }
}
