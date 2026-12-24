"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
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
import { NEWS_TAGS, staticNewsItems } from "@/lib/news";
import { isNewsTagKey } from "@/types/news";
import type { News, NewsTagKey } from "@/types/news";
import FolderUpload from "@/components/admin/FolderUpload";
import { Pencil, Plus, Trash2 } from "lucide-react";

interface NewsForm {
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  tag: NewsTagKey;
  image: string;
  images: string[];
  video: string;
  order: string;
  status: string;
}

const emptyForm: NewsForm = {
  title: "",
  titleEn: "",
  description: "",
  descriptionEn: "",
  tag: "solidarite",
  image: "",
  images: [],
  video: "",
  order: "0",
  status: "published",
};

export default function NewsPage() {
  const [items, setItems] = useState<News[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [form, setForm] = useState<NewsForm>(emptyForm);
  const [error, setError] = useState("");

  const fetchItems = useCallback(async () => {
    try {
      setError("");
      const { db } = getFirebase();
      const snap = await getDocs(collection(db, "news"));
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as News[];
      data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setItems(data);
    } catch (err) {
      console.error("Erreur chargement des actualités :", err);
      setError(
        "Impossible de charger les actualités. Vérifie ta connexion et tes autorisations Firestore."
      );
    }
  }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(!showForm || editingId !== null);
    setError("");
  };

  const openEditForm = (item: News) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      titleEn: item.titleEn || "",
      description: item.description || "",
      descriptionEn: item.descriptionEn || "",
      tag: item.tag || "solidarite",
      image: item.image || "",
      images: Array.isArray(item.images) ? item.images : [],
      video: item.video || "",
      order: String(item.order ?? 0),
      status: item.status || "published",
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

    setLoading(true);
    setError("");

    try {
      const { db } = getFirebase();
      const payload = {
        title: form.title.trim(),
        titleEn: form.titleEn.trim(),
        description: form.description.trim(),
        descriptionEn: form.descriptionEn.trim(),
        tag: form.tag,
        image: form.image,
        images: form.images,
        video: form.video.trim(),
        order: parseInt(form.order, 10) || 0,
        status: form.status,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "news", editingId), payload);
      } else {
        await addDoc(collection(db, "news"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      closeForm();
      await fetchItems();
    } catch (err) {
      console.error("Erreur enregistrement actualité :", err);
      setError(
        "Impossible d'enregistrer cette actualité. Vérifie ta connexion et tes règles Firestore."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item: News) => {
    if (
      !confirm(
        `Supprimer l'actualité « ${item.title} » ? Cette action est définitive.`
      )
    )
      return;

    try {
      setError("");
      const { db } = getFirebase();
      await deleteDoc(doc(db, "news", item.id));
      if (editingId === item.id) closeForm();
      await fetchItems();
    } catch (err) {
      console.error("Erreur suppression actualité :", err);
      setError("Impossible de supprimer cette actualité.");
    }
  };

  const handleImportStatic = async () => {
    if (importing) return;
    setImporting(true);
    setError("");
    try {
      const { db } = getFirebase();
      const existing = await getDocs(collection(db, "news"));
      const existingTitles = new Set(
        existing.docs.map((d) => (d.data() as { title?: string }).title)
      );
      const toImport = staticNewsItems().filter(
        (n) => !existingTitles.has(n.title)
      );
      for (const n of toImport) {
        await addDoc(collection(db, "news"), {
          title: n.title,
          titleEn: n.titleEn || "",
          description: n.description || "",
          descriptionEn: n.descriptionEn || "",
          tag: n.tag || "solidarite",
          image: n.image || "",
          images: [],
          video: n.video || "",
          order: 0,
          status: "published",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await fetchItems();
    } catch (err) {
      console.error("Erreur import des actualités :", err);
      setError(
        "Impossible d'importer les actualités. Vérifie tes règles Firestore."
      );
    } finally {
      setImporting(false);
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 rounded-full border border-[#e5e5e5] bg-[#fafafa] text-sm text-[#000000] placeholder:text-[#8a8a8a] focus:border-[#000000] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#000000]/10 transition";
  const labelCls =
    "text-xs font-medium text-[#8a8a8a] uppercase tracking-wider block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#e5e5e5]/80 text-xs text-[#666666] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#000000]" />
            <span>Site public</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-light tracking-tight text-[#000000]">
            Actualités
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            {items.length} actualité{items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-[#000000] text-white text-sm font-light px-4 py-2.5 rounded-full hover:bg-[#333333] transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ajouter une actualité
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-full border border-[#e5e5e5] bg-[#f5f5f5] px-4 py-3 text-sm text-black">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {showForm && (
          <div className="rounded-2xl bg-white p-6 border border-[#e5e5e5]/70">
            <h2 className="mb-5 text-base font-light text-[#000000]">
              {editingId ? "Modifier l'actualité" : "Nouvelle actualité"}
            </h2>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className={labelCls}>Titre (FR) *</label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, title: e.target.value }))
                  }
                  required
                  placeholder="Titre de l'actualité"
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

              <div>
                <label className={labelCls}>Mot-clé</label>
                <select
                  value={form.tag}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (isNewsTagKey(value)) {
                      setForm((p) => ({ ...p, tag: value }));
                    }
                  }}
                  className={`${inputCls} bg-white`}
                >
                  {NEWS_TAGS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label.fr}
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
                  className={`${inputCls} bg-white`}
                >
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelCls}>Description (FR)</label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  rows={5}
                  placeholder="Texte affiché seulement dans la modale quand on clique sur l'actualité..."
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
                  rows={4}
                  placeholder="English description (optionnel)"
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="md:col-span-2">
                <FolderUpload
                  folder="news"
                  label="Image de couverture (celle de la tuile)"
                  currentImage={form.image}
                  onUpload={(url) => setForm((p) => ({ ...p, image: url }))}
                />
              </div>

              <div className="md:col-span-2">
                <FolderUpload
                  folder="news"
                  multiple
                  label="Autres images (affichées dans la modale)"
                  images={form.images}
                  onChange={(urls) => setForm((p) => ({ ...p, images: urls }))}
                />
              </div>

              <div>
                <label className={labelCls}>Vidéo (URL, optionnel)</label>
                <input
                  value={form.video}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, video: e.target.value }))
                  }
                  placeholder="/portfolio/... ou https://..."
                  className={inputCls}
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
                  className="rounded-full bg-[#000000] px-4 py-2.5 text-sm font-light text-white transition hover:bg-[#333333] disabled:opacity-50"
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
                  className="rounded-full bg-white px-4 py-2.5 text-sm font-light text-[#333333] border border-[#e5e5e5] transition hover:bg-[#f0f0f0]"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-white border border-[#e5e5e5]/70">
          {items.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#666666]">
                Aucune actualité pour l&apos;instant.
              </p>
              <p className="mt-1 text-xs text-[#8a8a8a]">
                La collection Firestore « news » est créée automatiquement au
                premier enregistrement. Tu peux aussi importer les actualités déjà
                présentes sur le site.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleImportStatic}
                  disabled={importing}
                  className="rounded-full bg-white px-4 py-2.5 text-sm font-light text-[#333333] border border-[#e5e5e5] transition hover:bg-[#f0f0f0] disabled:opacity-50"
                >
                  {importing
                    ? "Import en cours..."
                    : "Importer les actualités existantes"}
                </button>
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="rounded-full bg-[#000000] text-white text-sm font-light px-4 py-2.5 transition hover:bg-[#333333]"
                >
                  Ajouter une actualité
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#eeeeee] bg-[#fafafa]">
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Titre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Mot-clé
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Ordre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const tag = NEWS_TAGS.find((t) => t.key === item.tag);
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-[#eeeeee] last:border-0 hover:bg-[#f0f0f0]/60 transition"
                      >
                        <td className="px-6 py-4 text-sm font-light text-[#000000]">
                          {item.title}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#666666]">
                          {tag?.label.fr || "—"}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#8a8a8a]">
                          {item.order ?? 0}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium border ${
                              item.status === "published"
                                ? "bg-black text-white border-black"
                                : "bg-[#f0f0f0] text-[#666666] border-[#e5e5e5]"
                            }`}
                          >
                            {item.status === "published"
                              ? "Publié"
                              : "Brouillon"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            aria-label={`Modifier ${item.title}`}
                            title="Modifier"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#666666] transition hover:bg-[#e5e5e5] hover:text-[#000000] mr-2"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            aria-label={`Supprimer ${item.title}`}
                            title="Supprimer"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#8a8a8a] transition hover:bg-[#f0f0f0] hover:text-black"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
