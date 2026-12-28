import type { NextRequest } from "next/server";

// Vérifie le jeton Firebase de l'admin connecté (API Identity Toolkit)
// et compare l'adresse du compte à celle de l'admin si elle est configurée.
export async function isAdminToken(idToken: string): Promise<boolean> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!idToken || !apiKey) return false;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { users?: { email?: string }[] };
    const user = Array.isArray(data.users) ? data.users[0] : undefined;
    if (!user) return false;
    const adminEmail = (
      process.env.ADMIN_EMAIL ||
      process.env.NEXT_PUBLIC_ADMIN_EMAIL ||
      ""
    )
      .trim()
      .replace(/^['"]|['"]$/g, "")
      .trim()
      .toLowerCase();
    // Sans adresse admin configurée, on accepte tout compte connecté.
    return (
      !adminEmail ||
      (user.email ?? "").trim().toLowerCase() === adminEmail
    );
  } catch {
    return false;
  }
}

// Lit le jeton « Authorization: Bearer <idToken> » de la requête.
export async function isAdminRequest(request: NextRequest): Promise<boolean> {
  const header = request.headers.get("authorization") ?? "";
  const idToken = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  return isAdminToken(idToken);
}
