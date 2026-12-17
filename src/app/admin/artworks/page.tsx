
"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { getFirebase } from "@/lib/firebase";

import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";

import { MUSEUM_SLOTS, FORMAT_HINT } from "@/lib/museum-slots";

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
  const [loading, setLoading] = useState(false);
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

  // Enregistrement d'une nouvelle œuvre
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const { db } = getFirebase();

      await addDoc(collection(db, "artworks"), {
        ...form,
        title: form.title.trim(),
        year: parseInt(form.year, 10) || 0,
        slug: form.title.trim().toLowerCase().replace(/\s+/g, "-"),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setForm(emptyForm);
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

  // Suppression d'une œuvre
  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette œuvre ?")) return;

    try {
      setError("");

      const { db } = getFirebase();

      await deleteDoc(doc(db, "artworks", id));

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
    "w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/10";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* SIDEBAR */}
      <aside className="w-56 bg-white border-r border-gray-100 flex flex-col py-6 px-4 fixed h-full">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 bg-black rounded-lg" />
          <span className="font-semibold text-sm text-gray-900">
            ONEMA Museum
          </span>
        </div>

        <p className="text-xs text-gray-400 uppercase tracking-widest mb-2 px-2">
          Menu
        </p>

        <nav className="flex flex-col gap-1">
          {[
            { label: "Vue d'ensemble", href: "/admin/dashboard" },
            { label: "Œuvres", href: "/admin/artworks", active: true },
            { label: "Galeries", href: "/admin/galleries" },
            { label: "Emplacements 3D", href: "/admin/settings" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`px-3 py-2.5 rounded-xl text-sm transition ${
                item.active
                  ? "bg-black text-white font-medium"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main className="ml-56 flex-1 p-8">
        {/* EN-TÊTE */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Œuvres
            </h1>

            <p className="text-sm text-gray-400 mt-0.5">
              {artworks.length} œuvre
              {artworks.length !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="bg-black text-white text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition"
          >
            + Ajouter une œuvre
          </button>
        </div>

        {/* MESSAGE D'ERREUR */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* FORMULAIRE */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">
              Nouvelle œuvre
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-2 gap-4"
            >
              {/* TITRE */}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Titre *
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Artiste
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Année
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Catégorie
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Galerie *
                </label>

                <select
                  name="galleryId"
                  value={form.galleryId}
                  onChange={handleChange}
                  required
                  className={`${inputCls} bg-white`}
                >
                  <option value="">
                    Sélectionner une galerie
                  </option>

                  {galleries.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* EMPLACEMENT 3D */}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Emplacement 3D *
                </label>

                <select
                  name="museumObjectId"
                  value={form.museumObjectId}
                  onChange={handleChange}
                  required
                  className={`${inputCls} bg-white`}
                >
                  <option value="">
                    Choisir un emplacement
                  </option>

                  {MUSEUM_SLOTS.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.label} · {slot.format}
                    </option>
                  ))}
                </select>

                {form.museumObjectId && (
                  <p className="text-xs text-gray-400 mt-1">
                    Image de couverture conseillée :{" "}
                    {FORMAT_HINT[
                      MUSEUM_SLOTS.find(
                        (s) => s.id === form.museumObjectId
                      )!.format
                    ]}
                  </p>
                )}
              </div>

              {/* MATÉRIAUX */}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Matériaux
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Dimensions
                </label>

                <input
                  name="dimensions"
                  value={form.dimensions}
                  onChange={handleChange}
                  placeholder="120 x 80 cm"
                  className={inputCls}
                />
              </div>

              {/* IMAGE PRINCIPALE */}
              <div className="col-span-2">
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
              <div className="col-span-2">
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
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Description *
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Tags
                </label>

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
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Statut
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={`${inputCls} bg-white`}
                >
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                </select>
              </div>

              {/* BOUTONS */}
              <div className="col-span-2 flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-black text-white text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-gray-200 text-gray-600 text-sm px-4 py-2.5 rounded-xl hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TABLEAU DES ŒUVRES */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {artworks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-400 text-sm">
                Aucune œuvre pour l&apos;instant.
              </p>

              <p className="text-gray-300 text-xs mt-1">
                Commence par ajouter une œuvre.
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">
                    Titre
                  </th>

                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">
                    Artiste
                  </th>

                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">
                    Galerie
                  </th>

                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">
                    Emplacement 3D
                  </th>

                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">
                    Statut
                  </th>

                  <th className="px-6 py-4" />
                </tr>
              </thead>

              <tbody>
                {artworks.map((artwork) => (
                  <tr
                    key={artwork.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {artwork.title}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {artwork.artist || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {getGalleryName(artwork.galleryId)}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-400 font-mono">
                      {artwork.museumObjectId || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          artwork.status === "published"
                            ? "bg-green-50 text-green-600"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {artwork.status === "published"
                          ? "Publié"
                          : "Brouillon"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(artwork.id)}
                        className="text-xs text-red-400 hover:text-red-600 transition"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
