import { v2 as cloudinary } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const FOLDER = "onema-museum/documents";

// Signature d'upload direct vers Cloudinary pour le PDF du portfolio.
// Vercel limite le corps d'une requête de fonction à 4,5 Mo : le PDF (jusqu'à 10 Mo)
// part directement du navigateur vers Cloudinary, seule la signature passe par ici.
export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary non configuré" },
      { status: 500 }
    );
  }
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { folder: FOLDER, timestamp },
    apiSecret
  );
  return NextResponse.json({
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder: FOLDER,
  });
}
