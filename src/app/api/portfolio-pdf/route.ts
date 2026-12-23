import { v2 as cloudinary } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";
import { getPortfolioPdf } from "@/lib/settings-server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  DEFAULT_PDF_NAME,
  cloudinaryDownloadUrl,
  cloudinaryPdfPublicId,
} from "@/lib/portfolio-download";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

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

// Supprime un ancien PDF du portfolio sur Cloudinary (admin connecté uniquement).
// Appelé après le remplacement du PDF ou son retrait, pour ne garder qu'un fichier.
export async function DELETE(request: NextRequest) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let url = "";
  try {
    const body = (await request.json()) as { url?: unknown };
    url = typeof body.url === "string" ? body.url : "";
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const publicId = cloudinaryPdfPublicId(url);
  if (!publicId) {
    // URL absente ou externe : rien à supprimer sur Cloudinary.
    return NextResponse.json({ deleted: false });
  }

  try {
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: "raw",
      type: "upload",
      invalidate: true,
    });
    return NextResponse.json({ deleted: res.result === "ok" });
  } catch (error) {
    console.error("Suppression ancien PDF portfolio :", error);
    return NextResponse.json({ error: "Suppression impossible" }, { status: 502 });
  }
}
