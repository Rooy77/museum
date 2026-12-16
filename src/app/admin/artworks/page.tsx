"use client";

import { useEffect, useState } from "react";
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

interface Gallery { id: string; name: string; }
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

  const fetchData = async () => {
    const { db } = getFirebase();
    const artSnap = await getDocs(collection(db, "artworks"));
    const galSnap = await getDocs(collection(db, "galleries"));
    setArtworks(artSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Artwork[]);
    setGalleries(galSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Gallery[]);
  };

  useEffect(() => { fetchData(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { db } = getFirebase();
    await addDoc(collection(db, "artworks"), {
      ...form,
      year: parseInt(form.year) || 0,
      slug: form.title.toLowerCase().replace(/\s+/g, "-"),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setForm(emptyForm);
    setShowForm(false);
    setLoading(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette œuvre ?")) return;
    const { db } = getFirebase();
    await deleteDoc(doc(db, "artworks", id));
    fetchData();
  };

  const getGalleryName = (id: string) =>
    galleries.find((g) => g.id === id)?.name || "—";

  const inputCls =
    "w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/10";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-56 bg-white border-r border-gray-100 flex flex-col py-6 px-4 fixed h-full">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 bg-black rounded-lg" />
          <span className="font-semibold text-sm text-gray-900">ONEMA Museum</span>
        </div>
        <p className="text-xs text-gray-400 uppercase tracking-widest mb-2 px-2">Menu</p>
        <nav className="flex flex-col gap-1">
          {[
            { label: "Vue d'ensemble", href: "/admin/dashboard" },
            { label: "Œuvres", href: "/admin/artworks", active: true },
            { label: "Galeries", href: "/admin/galleries" },
            { label: "Emplacements 3D", href: "/admin/settings" },
          ].map((item) => (
            <a key={item.href} href={item.href}
              className={`px-3 py-2.5 rounded-xl text-sm transition ${
                item.active ? "bg-black text-white font-medium" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      <main className="ml-56 flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Œuvres</h1>
            <p className="text-sm text-gray-400 mt-0.5">{artworks.length} œuvre{artworks.length !== 1 ? "s" : ""}</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-black text-white text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition">
            + Ajouter une œuvre
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Nouvelle œuvre</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Titre *</label>
                <input name="title" value={form.title} onChange={handleChange} required
                  placeholder="Titre de l'œuvre" className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Artiste</label>
                <input name="artist" value={form.artist} onChange={handleChange}
                  placeholder="Nom de l'artiste" className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Année</label>
                <input name="year" value={form.year} onChange={handleChange}
                  type="number" placeholder="2024" className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Catégorie</label>
                <input name="category" value={form.category} onChange={handleChange}
                  placeholder="Peinture, Sculpture..." className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Galerie *</label>
                <select name="galleryId" value={form.galleryId} onChange={handleChange} required
                  className={`${inputCls} bg-white`}>
                  <option value="">Sélectionner une galerie</option>
                  {galleries.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Emplacement 3D *</label>
                <input name="museumObjectId" value={form.museumObjectId} onChange={handleChange}
                  placeholder="Ex: Artwork_01" className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Matériaux</label>
                <input name="materials" value={form.materials} onChange={handleChange}
                  placeholder="Huile sur toile..." className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Dimensions</label>
                <input name="dimensions" value={form.dimensions} onChange={handleChange}
                  placeholder="120 x 80 cm" className={inputCls} />
              </div>

              <div className="col-span-2">
                <ImageUpload
                  label="1. Image de couverture (celle exposée dans le musée)"
                  currentImage={form.mainImage}
                  onUpload={(url) => setForm((prev) => ({ ...prev, mainImage: url }))}
                />
              </div>

              <div className="col-span-2">
                <MultiImageUpload
                  label="2. Autres images de la série (affichées dans la modale)"
                  images={form.images}
                  onChange={(urls) => setForm((prev) => ({ ...prev, images: urls }))}
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-600 block mb-1">Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} required
                  rows={3} placeholder="Description de l'œuvre..."
                  className={`${inputCls} resize-none`} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tags</label>
                <input name="tags" value={form.tags} onChange={handleChange}
                  placeholder="art, moderne, africain (séparés par virgule)" className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Statut</label>
                <select name="status" value={form.status} onChange={handleChange}
                  className={`${inputCls} bg-white`}>
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                </select>
              </div>

              <div className="col-span-2 flex gap-3 pt-2">
                <button type="submit" disabled={loading}
                  className="bg-black text-white text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition disabled:opacity-50">
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="border border-gray-200 text-gray-600 text-sm px-4 py-2.5 rounded-xl hover:bg-gray-50 transition">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {artworks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-400 text-sm">Aucune œuvre pour l&apos;instant.</p>
              <p className="text-gray-300 text-xs mt-1">Commence par ajouter une œuvre.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Titre</th>
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Artiste</th>
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Galerie</th>
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Emplacement 3D</th>
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Statut</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody>
                {artworks.map((artwork) => (
                  <tr key={artwork.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{artwork.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{artwork.artist || "—"}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{getGalleryName(artwork.galleryId)}</td>
                    <td className="px-6 py-4 text-sm text-gray-400 font-mono">{artwork.museumObjectId || "—"}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        artwork.status === "published"
                          ? "bg-green-50 text-green-600"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {artwork.status === "published" ? "Publié" : "Brouillon"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(artwork.id)}
                        className="text-xs text-red-400 hover:text-red-600 transition">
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
