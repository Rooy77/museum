"use client";

import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebase } from "@/lib/firebase";
import { useRouter } from "next/navigation";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "")
  .trim()
  .replace(/^['"]|['"]$/g, "")
  .trim()
  .toLowerCase();

function messageRefus(email: string | null): string {
  const attendu = ADMIN_EMAIL || "(variable NEXT_PUBLIC_ADMIN_EMAIL non définie)";
  return `Ce compte Google (${email ?? ""}) n'a pas accès à l'administration. Compte attendu : ${attendu}.`;
}

// Le compte Google doit être celui de l'admin, si l'adresse est configurée.
function estAdmin(user: User): boolean {
  const mail = (user.email ?? "").trim().toLowerCase();
  return !ADMIN_EMAIL || mail === ADMIN_EMAIL;
}

function GoogleLogo() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3a7.2 7.2 0 0 1-10.7-3.78H1.34v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.36 14.31a7.2 7.2 0 0 1 0-4.62V6.6H1.34a12 12 0 0 0 0 10.8l4.02-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.34 6.6l4.02 3.09A7.16 7.16 0 0 1 12 4.77z"
      />
    </svg>
  );
}

function describeError(err: unknown): string {
  const code = (err as { code?: string }).code;
  if (code === "auth/popup-blocked") {
    return "Le navigateur a bloqué la fenêtre Google. Autorise les pop-ups puis réessaie.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Ce domaine n'est pas autorisé dans Firebase Authentication.";
  }
  if (code === "auth/operation-not-allowed") {
    return "La connexion Google n'est pas activée dans Firebase.";
  }
  if (code === "auth/network-request-failed") {
    return "Problème de connexion. Vérifie ton réseau.";
  }
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return "La connexion Google a été interrompue. Consulte la console pour identifier la cause.";
  }
  return `Erreur de connexion : ${code ?? "inconnue"}. Consulte la console.`;
}

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const { auth } = getFirebase();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && estAdmin(user)) {
        router.replace("/admin/dashboard");
      } else if (user) {
        void signOut(auth).finally(() => {
          setError(messageRefus(user.email));
          setChecking(false);
        });
      } else {
        setChecking(false);
      }
    });

    getRedirectResult(auth)
      .then((result) => {
        if (!result?.user) return;
        if (!estAdmin(result.user)) {
          signOut(auth);
          setError(
            messageRefus(result.user.email),
          );
          return;
        }
        router.replace("/admin/dashboard");
      })
      .catch((err) => {
        console.error("Erreur authentification Google :", err);
        setError(describeError(err));
      });

    return unsubscribe;
  }, [router]);

  const handleGoogle = async () => {
    setLoading(true);
    setError("");

    try {
      const { auth } = getFirebase();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        // Popup d'abord : fiable sur Vercel, où le stockage tiers du redirect
        // est bloqué par les navigateurs récents.
        const result = await signInWithPopup(auth, provider);
        if (!estAdmin(result.user)) {
          await signOut(auth);
          setError(
            messageRefus(result.user.email),
          );
          setLoading(false);
          return;
        }
        router.replace("/admin/dashboard");
      } catch (err) {
        const code = (err as { code?: string }).code;
        if (
          code === "auth/popup-blocked" ||
          code === "auth/operation-not-supported-in-this-environment" ||
          code === "auth/cancelled-popup-request"
        ) {
          // Repli : redirection complète si la popup ne s'ouvre pas.
          await signInWithRedirect(auth, provider);
          return;
        }
        throw err;
      }
    } catch (err) {
      console.error("Erreur authentification Google :", err);
      setError(describeError(err));
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-sm text-[#666666]">
          Vérification de la connexion...
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#000000] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-8">
        <div className="mb-8">
          <div className="w-10 h-10 bg-[#000000] rounded-full flex items-center justify-center text-white font-serif font-bold text-lg mb-4">
            P
          </div>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#000000]">
            Administration
          </h1>

          <p className="mt-1 text-sm text-[#666666]">
            Connecte-toi avec ton compte Google
          </p>
        </div>

        <div className="space-y-4">
          {error && (
            <p className="rounded-full bg-[#f5f5f5] px-3 py-3 text-sm text-black">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-full border border-[#e5e5e5] bg-white px-4 py-3 text-sm font-light text-[#000000] transition hover:bg-[#f0f0f0] disabled:opacity-50"
          >
            <GoogleLogo />
            {loading ? "Connexion en cours..." : "Continuer avec Google"}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#8a8a8a]">
                      Accès réservé à l&apos;administration du musée.
        </p>
      </div>
    </main>
  );
}