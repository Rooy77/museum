import { NextResponse } from "next/server";
import { getPortfolioPdf } from "@/lib/settings-server";
import { DEFAULT_PDF_NAME, cloudinaryDownloadUrl } from "@/lib/portfolio-download";

export const dynamic = "force-dynamic";

// Téléchargement du PDF du portfolio.
// 1. Redirection vers Cloudinary avec fl_attachment : aucun octet ne passe par la fonction Vercel.
// 2. Repli : proxy en flux (les réponses en flux ne sont pas limitées à 4,5 Mo sur Vercel).
export async function GET() {
  const pdf = await getPortfolioPdf();
  if (!pdf) {
    return NextResponse.json({ error: "PDF introuvable" }, { status: 404 });
  }

  const downloadUrl = cloudinaryDownloadUrl(pdf.url, pdf.fileName);
  if (downloadUrl) {
    return new NextResponse(null, {
      status: 307,
      headers: { Location: downloadUrl, "Cache-Control": "no-store" },
    });
  }

  try {
    const res = await fetch(pdf.url, { cache: "no-store" });
    if (!res.ok || !res.body) {
      return NextResponse.json({ error: "PDF indisponible" }, { status: 502 });
    }
    const raw = (pdf.fileName || DEFAULT_PDF_NAME).replace(/[\\/\r\n"]/g, "").trim();
    const fileName = /\.pdf$/i.test(raw) ? raw : `${raw || DEFAULT_PDF_NAME}.pdf`;
    return new Response(res.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${DEFAULT_PDF_NAME}.pdf"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Téléchargement PDF portfolio :", error);
    return NextResponse.json({ error: "PDF indisponible" }, { status: 502 });
  }
}
