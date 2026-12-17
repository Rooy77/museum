"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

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
import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";

import { MUSEUM_SLOTS, FORMAT_HINT } from "@/lib/museum-slots";
import { Pencil, Plus, Trash2 } from "lucide-react";

interface Gallery {
  id: string;
  name: string;
}

interface Artwork {
  id: string;
  title: string;
  artist: string;
  status: string;
  galleryId: string;
  category: string;
  year: number;
  museumObjectId: string;
  description?: string;
  materials?: string;
  dimensions?: string;
  tags?: string[];
  featured?: boolean;
  mainImage?: string;
  images?: string[];
}

const emptyForm = {
  title: "",
  artist: "",
  year: "",
  category: "",
  description: "",
  galleryId: "",
  museumObjectId: "",
  materials: "",
  dimensions: "",
  tags: "",
  featured: false,
  status: "draft",
  mainImage: "",
  images: [] as string[],
};

export default function ArtworksPage() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [galleries, setGalleries] = useState<Gallery[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  // Chargement des œuvres et des galeries
  const fetchData = useCallback(async () => {
    try {
      setError("");

      const { db } = getFirebase();

      const [artSnap, galSnap] = await Promise.all([
        getDocs(collection(db, "artworks")),
        getDocs(collection(db, "galleries")),
      ]);

      setArtworks(
        artSnap.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        })) as Artwork[]
      );

      setGalleries(
        galSnap.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        })) as Gallery[]
      );
    } catch (err) {
      console.error("Erreur chargement des données :", err);
      setError(
        "Impossible de charger les œuvres et les galeries. Vérifie ta connexion et tes autorisations Firestore."
      );
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  // Gestion des champs du formulaire
  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(!showForm || editingId !== null);
  };

  const openEditForm = (artwork: Artwork) => {
    setEditingId(artwork.id);
    setForm({
      title: artwork.title || "",
      artist: artwork.artist || "",
      year: artwork.year ? String(artwork.year) : "",
      category: artwork.category || "",
      description: artwork.description || "",
      galleryId: artwork.galleryId || "",
      museumObjectId: artwork.museumObjectId || "",
      materials: artwork.materials || "",
      dimensions: artwork.dimensions || "",
      tags: Array.isArray(artwork.tags) ? artwork.tags.join(", ") : "",
      featured: Boolean(artwork.featured),
      status: artwork.status || "draft",
      mainImage: artwork.mainImage || "",
      images: Array.isArray(artwork.images) ? artwork.images : [],
    });
    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  // Enregistrement d'une œuvre (création ou modification)
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const { db } = getFirebase();

      const payload = {
        ...form,
        title: form.title.trim(),
        year: parseInt(form.year, 10) || 0,
        slug: form.title.trim().toLowerCase().replace(/\s+/g, "-"),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "artworks", editingId), payload);
      } else {
        await addDoc(collection(db, "artworks"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchData();
    } catch (err) {
      console.error("Erreur enregistrement œuvre :", err);

      setError(
        "Impossible d'enregistrer cette œuvre. Vérifie ta connexion et tes règles Firestore."
      );
    } finally {
      setLoading(false);
    }
  };

  // Changement de statut direct depuis le tableau
  const handleStatusChange = async (artwork: Artwork, status: string) => {
    if (statusLoadingId) return;

    setStatusLoadingId(artwork.id);
    setError("");

    try {
      const { db } = getFirebase();

      await updateDoc(doc(db, "artworks", artwork.id), {
        status,
        updatedAt: serverTimestamp(),
      });

      setArtworks((prev) =>
        prev.map((a) => (a.id === artwork.id ? { ...a, status } : a))
      );
    } catch (err) {
      console.error("Erreur changement de statut :", err);

      setError("Impossible de changer le statut de cette œuvre.");
    } finally {
      setStatusLoadingId(null);
    }
  };

  // Suppression d'une œuvre
  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette œuvre ?")) return;

    try {
      setError("");

      const { db } = getFirebase();

      await deleteDoc(doc(db, "artworks", id));

      if (editingId === id) closeForm();

      await fetchData();
    } catch (err) {
      console.error("Erreur suppression œuvre :", err);

      setError("Impossible de supprimer cette œuvre.");
    }
  };

  // Récupération du nom de la galerie
  const getGalleryName = (id: string) =>
    galleries.find((g) => g.id === id)?.name || "—";

  const inputCls =
    "w-full px-4 py-2.5 rounded-xl border border-[#e4e0d2] bg-[#f7f4ea]/60 text-sm text-[#12241d] placeholder:text-[#7b8b84] focus:border-[#0d3b32] focus:bg-[#fffdf6] focus:outline-none focus:ring-4 focus:ring-[#0d3b32]/10 transition";
  const labelCls =
    "text-xs font-medium text-[#7b8b84] uppercase tracking-wider block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#fffdf6] border border-[#e4e0d2]/80 text-xs text-[#5f726a] mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#2aa692]" />
            <span>Catalogue</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#12241d]">
            Œuvres
          </h1>
          <p className="mt-1 text-sm text-[#5f726a]">
            {artworks.length} œuvre
            {artworks.length !== 1 ? "s" : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-[#0d3b32] text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-[#12241d] transition shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ajouter une œuvre
        </button>
      </div>

      {/* MESSAGE D'ERREUR */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {/* FORMULAIRE */}
        {showForm && (
          <div className="rounded-2xl bg-[#fffdf6] p-6 border border-[#e4e0d2]/70 shadow-2xs">
            <h2 className="mb-5 text-base font-semibold text-[#12241d]">
              {editingId ? "Modifier l'œuvre" : "Nouvelle œuvre"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {/* TITRE */}
              <div>
                <label className={labelCls}>Titre *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="Titre de l'œuvre"
                  className={inputCls}
                />
              </div>

              {/* ARTISTE */}
              <div>
                <label className={labelCls}>Artiste</label>
                <input
                  name="artist"
                  value={form.artist}
                  onChange={handleChange}
                  placeholder="Nom de l'artiste"
                  className={inputCls}
                />
              </div>

              {/* ANNÉE */}
              <div>
                <label className={labelCls}>Année</label>
                <input
                  name="year"
                  value={form.year}
                  onChange={handleChange}
                  type="number"
                  placeholder="2024"
                  className={inputCls}
                />
              </div>

              {/* CATÉGORIE */}
              <div>
                <label className={labelCls}>Catégorie</label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Peinture, Sculpture..."
                  className={inputCls}
                />
              </div>

              {/* GALERIE */}
              <div>
                <label className={labelCls}>Galerie *</label>
                <select
                  name="galleryId"
                  value={form.galleryId}
                  onChange={handleChange}
                  required
                  className={`${inputCls} bg-[#fffdf6]`}
                >
                  <option value="">Sélectionner une galerie</option>
                  {galleries.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* EMPLACEMENT 3D */}
              <div>
                <label className={labelCls}>Emplacement 3D *</label>
                <select
                  name="museumObjectId"
                  value={form.museumObjectId}
                  onChange={handleChange}
                  required
                  className={`${inputCls} bg-[#fffdf6]`}
                >
                  <option value="">Choisir un emplacement</option>
                  {MUSEUM_SLOTS.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.label} · {slot.format}
                    </option>
                  ))}
                </select>

                {form.museumObjectId && (
                  <p className="text-xs text-[#7b8b84] mt-1">
                    Image de couverture conseillée :{" "}
                    {
                      FORMAT_HINT[
                        MUSEUM_SLOTS.find(
                          (s) => s.id === form.museumObjectId
                        )!.format
                      ]
                    }
                  </p>
                )}
              </div>

              {/* MATÉRIAUX */}
              <div>
                <label className={labelCls}>Matériaux</label>
                <input
                  name="materials"
                  value={form.materials}
                  onChange={handleChange}
                  placeholder="Huile sur toile..."
                  className={inputCls}
                />
              </div>

              {/* DIMENSIONS */}
              <div>
                <label className={labelCls}>Dimensions</label>
                <input
                  name="dimensions"
                  value={form.dimensions}
                  onChange={handleChange}
                  placeholder="120 x 80 cm"
                  className={inputCls}
                />
              </div>

              {/* IMAGE PRINCIPALE */}
              <div className="md:col-span-2">
                <ImageUpload
                  label="1. Image de couverture (celle exposée dans le musée)"
                  currentImage={form.mainImage}
                  onUpload={(url) =>
                    setForm((prev) => ({
                      ...prev,
                      mainImage: url,
                    }))
                  }
                />
              </div>

              {/* AUTRES IMAGES */}
              <div className="md:col-span-2">
                <MultiImageUpload
                  label="2. Autres images de la série (affichées dans la modale)"
                  images={form.images}
                  onChange={(urls) =>
                    setForm((prev) => ({
                      ...prev,
                      images: urls,
                    }))
                  }
                />
              </div>

              {/* DESCRIPTION */}
              <div className="md:col-span-2">
                <label className={labelCls}>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Description de l'œuvre..."
                  className={`${inputCls} resize-none`}
                />
              </div>

              {/* TAGS */}
              <div>
                <label className={labelCls}>Tags</label>
                <input
                  name="tags"
                  value={form.tags}
                  onChange={handleChange}
                  placeholder="art, moderne, africain (séparés par virgule)"
                  className={inputCls}
                />
              </div>

              {/* STATUT */}
              <div>
                <label className={labelCls}>Statut</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={`${inputCls} bg-[#fffdf6]`}
                >
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                </select>
              </div>

              {/* BOUTONS */}
              <div className="md:col-span-2 flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#0d3b32] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#12241d] disabled:opacity-50"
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
                  className="rounded-xl bg-[#fffdf6] px-4 py-2.5 text-sm font-medium text-[#3f534b] border border-[#e4e0d2] transition hover:bg-[#f7f4ea]"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TABLEAU DES ŒUVRES */}
        <div className="overflow-hidden rounded-2xl bg-[#fffdf6] border border-[#e4e0d2]/70 shadow-2xs">
          {artworks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#5f726a]">
                Aucune œuvre pour l&apos;instant.
              </p>
              <p className="mt-1 text-xs text-[#7b8b84]">
                Commence par ajouter une œuvre.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e9e5d8] bg-[#f7f4ea]/60">
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Titre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Artiste
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Galerie
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Emplacement 3D
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>

                <tbody>
                  {artworks.map((artwork) => (
                    <tr
                      key={artwork.id}
                      className="border-b border-[#e9e5d8] last:border-0 hover:bg-[#f7f4ea]/60 transition"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-[#12241d]">
                        {artwork.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#5f726a]">
                        {artwork.artist || "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#5f726a]">
                        {getGalleryName(artwork.galleryId)}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-[#7b8b84]">
                        {artwork.museumObjectId || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          aria-label={`Statut de ${artwork.title}`}
                          value={artwork.status || "draft"}
                          disabled={statusLoadingId === artwork.id}
                          onChange={(e) =>
                            handleStatusChange(artwork, e.target.value)
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium border cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#0d3b32]/10 disabled:opacity-50 ${
                            artwork.status === "published"
                              ? "bg-[#dff3ea] text-[#1f8577] border-[#b7e3d5]"
                              : "bg-[#efece0] text-[#5f726a] border-[#e4e0d2]"
                          }`}
                        >
                          <option value="draft">Brouillon</option>
                          <option value="published">Publié</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditForm(artwork)}
                          aria-label={`Modifier ${artwork.title}`}
                          title="Modifier"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#5f726a] transition hover:bg-[#efece0] hover:text-[#12241d] mr-2"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(artwork.id)}
                          aria-label={`Supprimer ${artwork.title}`}
                          title="Supprimer"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-400 transition hover:bg-red-50 hover:text-red-600"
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
