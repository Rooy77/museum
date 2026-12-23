// Téléchargement du PDF du portfolio : URL Cloudinary avec le drapeau fl_attachment.
// La redirection évite de faire passer le fichier (jusqu'à 10 Mo) par une fonction Vercel.
export const DEFAULT_PDF_NAME = "Portfolio-Plachiki-Benali";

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
