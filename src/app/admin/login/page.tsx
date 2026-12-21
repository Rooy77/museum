
"use client";

import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirebase } from "@/lib/firebase";
import { useRouter } from "next/navigation";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "")
  .trim()
  .toLowerCase();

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

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const { auth } = getFirebase();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/admin/dashboard");
      } else {
        setChecking(false);
      }
    });

    return unsubscribe;
  }, [router]);

  const handleGoogle = async () => {
    setLoading(true);
    setError("");

    try {
      const { auth } = getFirebase();
      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: "select_account",
      });

      const result = await signInWithPopup(auth, provider);
      const mail = (result.user.email ?? "").trim().toLowerCase();

      if (ADMIN_EMAIL && mail !== ADMIN_EMAIL) {
        await signOut(auth);
        setError(
          "Ce compte Google n'a pas accès à l'administration."
        );
        return;
      }

      router.replace("/admin/dashboard");
    } catch (err) {
      const firebaseError = err as {
        code?: string;
        message?: string;
      };

      console.error("Erreur authentification Google :", {
        code: firebaseError.code,
        message: firebaseError.message,
      });

      const code = firebaseError.code;

      if (code === "auth/popup-blocked") {
        setError("Le navigateur a bloqué la fenêtre Google. Autorise les pop-ups puis réessaie.");
      } else if (code === "auth/unauthorized-domain") {
        setError("Ce domaine n'est pas autorisé dans Firebase Authentication.");
      } else if (code === "auth/operation-not-allowed") {
        setError("La connexion Google n'est pas activée dans Firebase.");
      } else if (code === "auth/network-request-failed") {
        setError("Problème de connexion. Vérifie ton réseau.");
      } else if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      ) {
        setError("La connexion Google a été interrompue. Consulte la console pour identifier la cause.");
      } else {
        setError(
          `Erreur de connexion : ${code ?? "inconnue"}. Consulte la console.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#f7f4ea] flex items-center justify-center">
        <div className="text-sm text-[#5f726a]">
          Vérification de la connexion...
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f4ea] text-[#12241d] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#fffdf6] rounded-2xl p-8">
        <div className="mb-8">
          <div className="w-10 h-10 bg-[#0d3b32] rounded-full flex items-center justify-center text-white font-serif font-bold text-lg shadow-xs mb-4">
            P
          </div>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#12241d]">
            Administration
          </h1>

          <p className="mt-1 text-sm text-[#5f726a]">
            Connecte-toi avec ton compte Google
          </p>
        </div>

        <div className="space-y-4">
          {error && (
            <p className="rounded-full bg-red-50 px-3 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-full border border-[#e4e0d2] bg-[#fffdf6] px-4 py-3 text-sm font-medium text-[#12241d] shadow-xs transition hover:bg-[#f7f4ea] disabled:opacity-50"
          >
            <GoogleLogo />
            {loading ? "Connexion en cours..." : "Continuer avec Google"}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#7b8b84]">
          Accès réservé à l'administration du musée.
        </p>
      </div>
    </main>
  );
}
