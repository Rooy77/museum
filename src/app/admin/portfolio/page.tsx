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
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#fffdf6] border border-[#e4e0d2]/80 text-xs text-[#5f726a] mb-3 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-[#f6d01c]" />
          <span>Site public</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#12241d]">
          Portfolio PDF
        </h1>
        <p className="mt-1 text-sm text-[#5f726a]">
          Le PDF téléchargeable depuis la section « À propos » et le pied de page
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-full border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-[#fffdf6] p-6 border border-[#e4e0d2]/70 shadow-2xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#7b8b84]">
            Chargement...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${
                  pdfUrl
                    ? "bg-[#dff3ea] text-[#1f8577]"
                    : "bg-[#efece0] text-[#5f726a]"
                }`}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-[#12241d] truncate">
                    {pdfUrl
                      ? fileName || "Portfolio PDF"
                      : "Aucun PDF publié pour l'instant"}
                  </p>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium border ${
                      pdfUrl
                        ? "bg-[#dff3ea] text-[#1f8577] border-[#b7e3d5]"
                        : "bg-[#efece0] text-[#5f726a] border-[#e4e0d2]"
                    }`}
                  >
                    {pdfUrl ? "En ligne" : "Hors ligne"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#7b8b84]">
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
                  className="inline-flex items-center gap-2 rounded-full border border-[#e4e0d2] bg-[#fffdf6] px-4 py-2.5 text-sm font-medium text-[#3f534b] transition hover:bg-[#f7f4ea] self-start sm:self-auto"
                >
                  <ExternalLink className="w-4 h-4" />
                  Voir le PDF
                </a>
              )}
            </div>

            <div className="border-2 border-dashed border-[#e4e0d2] rounded-2xl p-6 bg-[#f7f4ea]/60 text-center">
              <label
                className={`inline-flex items-center gap-2 rounded-full bg-[#0d3b32] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#12241d] cursor-pointer ${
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
              <p className="mt-3 text-xs text-[#7b8b84]">
                Fichier PDF uniquement, 10 Mo maximum.
              </p>
            </div>

            {message && (
              <p className="text-sm text-[#1f8577] flex items-center gap-2">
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
                  className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Retirer le PDF
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl bg-[#fffdf6] p-6 border border-[#e4e0d2]/70 shadow-2xs">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efece0] text-[#12241d]">
            <FileDown className="w-4 h-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-[#12241d]">
              Où est stocké le fichier ?
            </p>
            <p className="mt-1 text-xs text-[#7b8b84] leading-relaxed">
              Le PDF est envoyé directement du navigateur vers Cloudinary, dans
              le dossier{" "}
              <span className="font-mono text-[#3f534b]">
                onema-museum/documents
              </span>
              . Un seul fichier est gardé : un nouvel envoi supprime l&apos;ancien
              PDF. Vercel n&apos;autorise pas l&apos;écriture dans le dossier{" "}
              <span className="font-mono text-[#3f534b]">public</span> à
              l&apos;exécution, le fichier ne peut donc pas y être rangé. Le
              lien est enregistré dans Firestore, collection{" "}
              <span className="font-mono text-[#3f534b]">settings</span>, document{" "}
              <span className="font-mono text-[#3f534b]">portfolio</span>. Le
              téléchargement passe par{" "}
              <span className="font-mono text-[#3f534b]">/api/portfolio-pdf</span>{" "}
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
