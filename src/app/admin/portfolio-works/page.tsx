"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import AdminShell from "@/components/admin/AdminShell";
import FolderUpload from "@/components/admin/FolderUpload";
import {
  PORTFOLIO_WORK_SECTIONS,
  isPortfolioWorkSection,
  staticPortfolioWorks,
  type PortfolioWork,
  type PortfolioWorkSection,
} from "@/lib/portfolio-works";
import { Pencil, Plus, Trash2 } from "lucide-react";

interface WorkForm {
  section: PortfolioWorkSection;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  coverImage: string;
  images: string[];
  order: string;
  status: string;
}

const emptyForm: WorkForm = {
  section: "illustration",
  titleFr: "",
  titleEn: "",
  descriptionFr: "",
  descriptionEn: "",
  coverImage: "",
  images: [],
  order: "0",
  status: "published",
};

export default function PortfolioWorksPage() {
  const [works, setWorks] = useState<PortfolioWork[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [form, setForm] = useState<WorkForm>(emptyForm);
  const [error, setError] = useState("");

  const fetchWorks = useCallback(async () => {
    try {
      setError("");
      const { db } = getFirebase();
      const snap = await getDocs(collection(db, "portfolioWorks"));
      const data = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((w) => {
          const item = w as Partial<PortfolioWork>;
          return isPortfolioWorkSection(item.section);
        }) as PortfolioWork[];
      data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setWorks(data);
    } catch (err) {
      console.error("Erreur chargement des travaux :", err);
      setError(
        "Impossible de charger les travaux. Vérifie ta connexion et tes autorisations Firestore."
      );
    }
  }, []);

  useEffect(() => {
    void fetchWorks();
  }, [fetchWorks]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(!showForm || editingId !== null);
    setError("");
  };

  const openEditForm = (work: PortfolioWork) => {
    setEditingId(work.id);
    setForm({
      section: work.section,
      titleFr: work.titleFr || "",
      titleEn: work.titleEn || "",
      descriptionFr: work.descriptionFr || "",
      descriptionEn: work.descriptionEn || "",
      coverImage: work.coverImage || "",
      images: Array.isArray(work.images) ? work.images : [],
      order: String(work.order ?? 0),
      status: work.status || "published",
    });
    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    if (!form.titleFr.trim()) {
      setError("Ajoute un titre.");
      return;
    }
    if (!form.coverImage) {
      setError("Ajoute une photo de couverture.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { db } = getFirebase();
      const payload = {
        section: form.section,
        titleFr: form.titleFr.trim(),
        titleEn: form.titleEn.trim(),
        descriptionFr: form.descriptionFr.trim(),
        descriptionEn: form.descriptionEn.trim(),
        coverImage: form.coverImage,
        images: form.images,
        order: parseInt(form.order, 10) || 0,
        status: form.status,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "portfolioWorks", editingId), payload);
      } else {
        await addDoc(collection(db, "portfolioWorks"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      closeForm();
      await fetchWorks();
    } catch (err) {
      console.error("Erreur enregistrement travail :", err);
      setError(
        "Impossible d'enregistrer ce travail. Vérifie ta connexion et tes règles Firestore."
      );
    } finally {
      setLoading(false);
    }
  };

  // Importe les images fixes des sections du portfolio dans Firestore
  const handleImportStatic = async () => {
    if (importing) return;
    setImporting(true);
    setError("");
    try {
      const { db } = getFirebase();
      const existing = await getDocs(collection(db, "portfolioWorks"));
      const existingKeys = new Set(
        existing.docs.map((d) => {
          const data = d.data() as Partial<PortfolioWork>;
          return `${data.section}|${(data.titleFr || "").trim()}`;
        })
      );
      const toImport = staticPortfolioWorks().filter(
        (w) => !existingKeys.has(`${w.section}|${w.titleFr.trim()}`)
      );
      for (const w of toImport) {
        await addDoc(collection(db, "portfolioWorks"), {
          ...w,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await fetchWorks();
    } catch (err) {
      console.error("Erreur import des travaux :", err);
      setError(
        "Impossible d'importer les images. Vérifie tes règles Firestore."
      );
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (work: PortfolioWork) => {
    if (
      !confirm(
        `Supprimer « ${work.titleFr} » ? Cette action est définitive.`
      )
    )
      return;

    try {
      setError("");
      const { db } = getFirebase();
      await deleteDoc(doc(db, "portfolioWorks", work.id));
      if (editingId === work.id) closeForm();
      await fetchWorks();
    } catch (err) {
      console.error("Erreur suppression travail :", err);
      setError("Impossible de supprimer ce travail.");
    }
  };

  const sectionLabel = (id: PortfolioWorkSection) =>
    PORTFOLIO_WORK_SECTIONS.find((s) => s.id === id)?.label.fr || id;

  const inputCls =
    "w-full px-4 py-2.5 rounded-full border border-[#e4e0d2] bg-[#f7f4ea]/60 text-sm text-[#12241d] placeholder:text-[#7b8b84] focus:border-[#0d3b32] focus:bg-[#fffdf6] focus:outline-none focus:ring-4 focus:ring-[#0d3b32]/10 transition";
  const labelCls =
    "text-xs font-medium text-[#7b8b84] uppercase tracking-wider block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#fffdf6] border border-[#e4e0d2]/80 text-xs text-[#5f726a] mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#2aa692]" />
            <span>Site public</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#12241d]">
            Illustration, BD et peinture
          </h1>
          <p className="mt-1 text-sm text-[#5f726a]">
            {works.length} travail{works.length !== 1 ? "x" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleImportStatic}
            disabled={importing}
            className="inline-flex items-center gap-2 bg-[#fffdf6] border border-[#e4e0d2] px-4 py-2.5 text-sm font-medium text-[#3f534b] rounded-full transition hover:bg-[#f7f4ea] disabled:opacity-50"
          >
            {importing
              ? "Import en cours..."
              : "Importer les images existantes"}
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 bg-[#0d3b32] text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-[#12241d] transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Ajouter un travail
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-full border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {showForm && (
          <div className="rounded-2xl bg-[#fffdf6] p-6 border border-[#e4e0d2]/70 shadow-2xs">
            <h2 className="mb-5 text-base font-semibold text-[#12241d]">
              {editingId ? "Modifier le travail" : "Nouveau travail"}
            </h2>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className={labelCls}>Section *</label>
                <select
                  value={form.section}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (isPortfolioWorkSection(value)) {
                      setForm((p) => ({ ...p, section: value }));
                    }
                  }}
                  className={`${inputCls} bg-[#fffdf6]`}
                >
                  {PORTFOLIO_WORK_SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label.fr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Statut</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, status: e.target.value }))
                  }
                  className={`${inputCls} bg-[#fffdf6]`}
                >
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Titre (FR) *</label>
                <input
                  value={form.titleFr}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, titleFr: e.target.value }))
                  }
                  required
                  placeholder="Titre du travail"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Titre (EN)</label>
                <input
                  value={form.titleEn}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, titleEn: e.target.value }))
                  }
                  placeholder="English title (optionnel)"
                  className={inputCls}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelCls}>Description (FR)</label>
                <textarea
                  value={form.descriptionFr}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, descriptionFr: e.target.value }))
                  }
                  rows={3}
                  placeholder="Petite description affichée avec les photos..."
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelCls}>Description (EN)</label>
                <textarea
                  value={form.descriptionEn}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, descriptionEn: e.target.value }))
                  }
                  rows={3}
                  placeholder="English description (optionnel)"
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="md:col-span-2">
                <FolderUpload
                  key={`cover-${editingId ?? "new"}`}
                  folder="artworks"
                  label="Photo de couverture *"
                  currentImage={form.coverImage}
                  onUpload={(url) =>
                    setForm((p) => ({ ...p, coverImage: url }))
                  }
                />
              </div>

              <div className="md:col-span-2">
                <FolderUpload
                  key={`images-${editingId ?? "new"}`}
                  folder="artworks"
                  multiple
                  label="Autres photos de la série"
                  images={form.images}
                  onChange={(urls) => setForm((p) => ({ ...p, images: urls }))}
                />
              </div>

              <div>
                <label className={labelCls}>Ordre d&apos;affichage</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, order: e.target.value }))
                  }
                  placeholder="0"
                  className={inputCls}
                />
              </div>

              <div className="md:col-span-2 flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-full bg-[#0d3b32] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#12241d] disabled:opacity-50"
                >
                  {loading
                    ? "Enregistrement..."
                    : editingId
                      ? "Mettre à jour"
                      : "Enregistrer"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-full bg-[#fffdf6] px-4 py-2.5 text-sm font-medium text-[#3f534b] border border-[#e4e0d2] transition hover:bg-[#f7f4ea]"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-[#fffdf6] border border-[#e4e0d2]/70 shadow-2xs">
          {works.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#5f726a]">
                Aucun travail pour l&apos;instant.
              </p>
              <p className="mt-1 text-xs text-[#7b8b84]">
                Ajoute une photo de couverture, une série de photos et une petite
                description. Le site affiche ensuite les travaux publiés à la
                place des images statiques de la section.
              </p>
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 rounded-full bg-[#0d3b32] text-white text-sm font-medium px-4 py-2.5 transition hover:bg-[#12241d]"
              >
                Ajouter un travail
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e9e5d8] bg-[#f7f4ea]/60">
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Couverture
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Titre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Section
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Ordre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {works.map((work) => (
                    <tr
                      key={work.id}
                      className="border-b border-[#e9e5d8] last:border-0 hover:bg-[#f7f4ea]/60 transition"
                    >
                      <td className="px-6 py-4">
                        {work.coverImage ? (
                          <Image
                            src={work.coverImage}
                            alt=""
                            width={48}
                            height={48}
                            unoptimized
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-sm text-[#7b8b84]">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-[#12241d]">
                        {work.titleFr}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#5f726a]">
                        {sectionLabel(work.section)}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#7b8b84]">
                        {work.order ?? 0}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium border ${
                            work.status === "published"
                              ? "bg-[#dff3ea] text-[#1f8577] border-[#b7e3d5]"
                              : "bg-[#efece0] text-[#5f726a] border-[#e4e0d2]"
                          }`}
                        >
                          {work.status === "published" ? "Publié" : "Brouillon"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditForm(work)}
                          aria-label={`Modifier ${work.titleFr}`}
                          title="Modifier"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#5f726a] transition hover:bg-[#efece0] hover:text-[#12241d] mr-2"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(work)}
                          aria-label={`Supprimer ${work.titleFr}`}
                          title="Supprimer"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-red-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
