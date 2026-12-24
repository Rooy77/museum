// Envoi d'une image vers Cloudinary via /api/upload, avec le jeton de l'admin connecté.
// Renvoie l'URL Cloudinary, ou null si l'envoi échoue.
import { getFirebase } from "@/lib/firebase";

export async function envoyerImage(
  formData: FormData
): Promise<string | null> {
  const { auth } = getFirebase();
  const idToken = await auth.currentUser?.getIdToken();
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
    body: formData,
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { url?: string };
  return data?.url ?? null;
}
