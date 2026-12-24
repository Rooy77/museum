"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import AdminShell from "@/components/admin/AdminShell";
import { Check, ExternalLink, FileDown, FileText, Trash2, Upload } from "lucide-react";

const MAX_SIZE = 10 * 1024 * 1024; // 10 Mo

export default function PortfolioPdfPage() {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const { db } = getFirebase();
      const snap = await getDoc(doc(db, "settings", "portfolio"));
      const data = snap.exists() ? snap.data() : {};
      setPdfUrl(typeof data.pdfUrl === "string" ? data.pdfUrl : "");
      setFileName(typeof data.fileName === "string" ? data.fileName : "");
    } catch (err) {
      console.error("Erreur chargement du PDF du portfolio :", err);
      setError(
        "Impossible de charger le PDF. Vérifie ta connexion et tes autorisations Firestore."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Supprime un PDF du dossier Cloudinary (ancien fichier ou fichier retiré).
  const deleteCloudinaryPdf = async (idToken: string, url: string) => {
    if (!url || !idToken) return false;
    try {
      const res = await fetch("/api/portfolio-pdf", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as { deleted?: boolean };
      return !!data?.deleted;
    } catch (err) {
      console.warn("PDF Cloudinary non supprimé :", err);
      return false;
    }
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploading) return;
    setError("");
    setMessage("");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choisis un fichier PDF.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Le PDF est trop lourd (10 Mo max).");
      return;
    }

    setUploading(true);
    const oldUrl = pdfUrl;
    try {
      const { auth, db } = getFirebase();
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Session expirée");

      // 1. Signature côté serveur (petit JSON), puis envoi direct du PDF à Cloudinary.
      // Le fichier ne passe pas par Vercel, dont la limite de corps est 4,5 Mo.
      const signRes = await fetch("/api/upload/sign", {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const sign = await signRes.json();
      if (!signRes.ok || !sign?.signature) {
        throw new Error(sign?.error || "Erreur signature");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", sign.apiKey);
      formData.append("timestamp", String(sign.timestamp));
      formData.append("signature", sign.signature);
      formData.append("folder", sign.folder);
      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sign.cloudName}/raw/upload`,
        { method: "POST", body: formData }
      );
      const uploaded = await uploadRes.json();
      if (!uploadRes.ok || !uploaded?.secure_url) {
        throw new Error(uploaded?.error?.message || "Erreur upload");
      }

      setSaving(true);
      await setDoc(
        doc(db, "settings", "portfolio"),
        {
          pdfUrl: uploaded.secure_url,
          fileName: file.name,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setPdfUrl(uploaded.secure_url);
      setFileName(file.name);
      // Un seul PDF est conservé : on supprime l'ancien fichier sur Cloudinary.
      const replaced = await deleteCloudinaryPdf(idToken, oldUrl);
      setMessage(
        replaced
          ? "PDF publié. L'ancien fichier est remplacé."
          : "PDF publié. Le bouton est visible sur le site."
      );
    } catch (err) {
      console.error("Erreur upload PDF portfolio :", err);
      setError(
        "Impossible de publier le PDF. Vérifie Cloudinary, Firestore et ta connexion."
      );
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (saving || uploading) return;
    if (
      !confirm(
        "Retirer le PDF du portfolio ? Le bouton sera masqué sur le site."
      )
    )
      return;
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const { auth, db } = getFirebase();
      const idToken = (await auth.currentUser?.getIdToken()) ?? "";
      await setDoc(
        doc(db, "settings", "portfolio"),
        { pdfUrl: "", fileName: "", updatedAt: serverTimestamp() },
        { merge: true }
      );
      await deleteCloudinaryPdf(idToken, pdfUrl);
      setPdfUrl("");
      setFileName("");
      setMessage("PDF retiré. Le bouton n'est plus affiché sur le site.");
    } catch (err) {
      console.error("Erreur retrait PDF portfolio :", err);
      setError("Impossible de retirer le PDF.");
    } finally {
      setSaving(false);
    }
  };

  const busy = uploading || saving;

  return (
    <AdminShell>
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#e5e5e5]/80 text-xs text-[#666666] mb-3">
          <span className="w-2 h-2 rounded-full bg-[#000000]" />
          <span>Site public</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-light tracking-tight text-[#000000]">
          Portfolio PDF
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Le PDF téléchargeable depuis la section « À propos » et le pied de page
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-full border border-[#e5e5e5] bg-[#f5f5f5] px-4 py-3 text-sm text-black">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 border border-[#e5e5e5]/70">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#8a8a8a]">
            Chargement...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${
                  pdfUrl
                    ? "bg-black text-white"
                    : "bg-[#f0f0f0] text-[#666666]"
                }`}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-light text-[#000000] truncate">
                    {pdfUrl
                      ? fileName || "Portfolio PDF"
                      : "Aucun PDF publié pour l'instant"}
                  </p>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium border ${
                      pdfUrl
                        ? "bg-black text-white border-black"
                        : "bg-[#f0f0f0] text-[#666666] border-[#e5e5e5]"
                    }`}
                  >
                    {pdfUrl ? "En ligne" : "Hors ligne"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#8a8a8a]">
                  {pdfUrl
                    ? "Les boutons « Télécharger le portfolio (PDF) » sont affichés sur le site."
                    : "Importe un PDF pour afficher les boutons de téléchargement sur le site."}
                </p>
              </div>
              {pdfUrl && (
                <a
                  href="/api/portfolio-pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#e5e5e5] bg-white px-4 py-2.5 text-sm font-light text-[#333333] transition hover:bg-[#f0f0f0] self-start sm:self-auto"
                >
                  <ExternalLink className="w-4 h-4" />
                  Voir le PDF
                </a>
              )}
            </div>

            <div className="border-2 border-dashed border-[#e5e5e5] rounded-2xl p-6 bg-[#fafafa] text-center">
              <label
                className={`inline-flex items-center gap-2 rounded-full bg-[#000000] px-4 py-2.5 text-sm font-light text-white transition hover:bg-[#333333] cursor-pointer ${
                  busy ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <Upload className="w-4 h-4" />
                {uploading
                  ? "Upload en cours..."
                  : saving
                    ? "Enregistrement..."
                    : pdfUrl
                      ? "Remplacer le PDF"
                      : "Choisir un PDF"}
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFile}
                  disabled={busy}
                  className="hidden"
                />
              </label>
              <p className="mt-3 text-xs text-[#8a8a8a]">
                Fichier PDF uniquement, 10 Mo maximum.
              </p>
            </div>

            {message && (
              <p className="text-sm text-[#333333] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                {message}
              </p>
            )}

            {pdfUrl && (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e5e5e5] bg-[#f5f5f5] px-4 py-2.5 text-sm font-light text-black transition hover:bg-[#e5e5e5] disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Retirer le PDF
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 border border-[#e5e5e5]/70">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f0f0f0] text-[#000000]">
            <FileDown className="w-4 h-4" />
          </span>
          <div>
            <p className="text-sm font-light text-[#000000]">
              Où est stocké le fichier ?
            </p>
            <p className="mt-1 text-xs text-[#8a8a8a] leading-relaxed">
              Le PDF est envoyé directement du navigateur vers Cloudinary, dans
              le dossier{" "}
              <span className="font-mono text-[#333333]">
                onema-museum/documents
              </span>
              . Un seul fichier est gardé : un nouvel envoi supprime l&apos;ancien
              PDF. Vercel n&apos;autorise pas l&apos;écriture dans le dossier{" "}
              <span className="font-mono text-[#333333]">public</span> à
              l&apos;exécution, le fichier ne peut donc pas y être rangé. Le
              lien est enregistré dans Firestore, collection{" "}
              <span className="font-mono text-[#333333]">settings</span>, document{" "}
              <span className="font-mono text-[#333333]">portfolio</span>. Le
              téléchargement passe par{" "}
              <span className="font-mono text-[#333333]">/api/portfolio-pdf</span>{" "}
              et prend le nom du fichier importé. Si le téléchargement échoue,
              active « Allow delivery of PDF and ZIP files » dans Cloudinary
              (Settings &gt; Security).
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
