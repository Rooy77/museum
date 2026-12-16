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
import AdminShell from "@/components/admin/AdminShell";
import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";
import { Plus } from "lucide-react";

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
    "w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5 transition";
  const labelCls = "text-xs font-medium text-zinc-400 uppercase tracking-wider block mb-1.5";
  const cardCls = "rounded-2xl bg-white p-6 border border-zinc-200/70 shadow-2xs";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-zinc-200/80 text-xs text-zinc-500 mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Collection du musée</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-950">Œuvres</h1>
          <p className="mt-1 text-sm text-zinc-500">{artworks.length} œuvre{artworks.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-zinc-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-800 transition shadow-xs">
          <Plus className="w-4 h-4" />
          Ajouter une œuvre
        </button>
      </div>

      <div className="space-y-5">
        {showForm && (
          <div className={cardCls}>
            <h2 className="mb-5 text-base font-semibold text-zinc-950">Nouvelle œuvre</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label className={labelCls}>Titre *</label>
                <input name="title" value={form.title} onChange={handleChange} required
                  placeholder="Titre de l'œuvre" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Artiste</label>
                <input name="artist" value={form.artist} onChange={handleChange}
                  placeholder="Nom de l'artiste" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Année</label>
                <input name="year" value={form.year} onChange={handleChange}
                  type="number" placeholder="2024" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Catégorie</label>
                <input name="category" value={form.category} onChange={handleChange}
                  placeholder="Peinture, Sculpture..." className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Galerie *</label>
                <select name="galleryId" value={form.galleryId} onChange={handleChange} required
                  className={inputCls}>
                  <option value="">Sélectionner une galerie</option>
                  {galleries.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Emplacement 3D *</label>
                <input name="museumObjectId" value={form.museumObjectId} onChange={handleChange}
                  placeholder="Ex: Artwork_01" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Matériaux</label>
                <input name="materials" value={form.materials} onChange={handleChange}
                  placeholder="Huile sur toile..." className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Dimensions</label>
                <input name="dimensions" value={form.dimensions} onChange={handleChange}
                  placeholder="120 x 80 cm" className={inputCls} />
              </div>

              <div className="sm:col-span-2">
                <ImageUpload
                  label="1. Image de couverture (celle exposée dans le musée)"
                  currentImage={form.mainImage}
                  onUpload={(url) => setForm((prev) => ({ ...prev, mainImage: url }))}
                />
              </div>

              <div className="sm:col-span-2">
                <MultiImageUpload
                  label="2. Autres images de la série (affichées dans la modale)"
                  images={form.images}
                  onChange={(urls) => setForm((prev) => ({ ...prev, images: urls }))}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelCls}>Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} required
                  rows={3} placeholder="Description de l'œuvre..."
                  className={`${inputCls} resize-none`} />
              </div>

              <div>
                <label className={labelCls}>Tags</label>
                <input name="tags" value={form.tags} onChange={handleChange}
                  placeholder="art, moderne, africain (séparés par virgule)" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Statut</label>
                <select name="status" value={form.status} onChange={handleChange}
                  className={inputCls}>
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2 sm:col-span-2">
                <button type="submit" disabled={loading}
                  className="rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-zinc-800 disabled:opacity-50">
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-zinc-600 border border-zinc-200 transition hover:bg-zinc-50">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-white border border-zinc-200/70 shadow-2xs">
          {artworks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-zinc-500">Aucune œuvre pour l&apos;instant.</p>
              <p className="mt-1 text-xs text-zinc-400">Commence par ajouter une œuvre.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/50">
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Titre</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Artiste</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Galerie</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Emplacement 3D</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {artworks.map((artwork) => (
                    <tr key={artwork.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/60 transition">
                      <td className="px-6 py-4 text-sm font-medium text-zinc-950">{artwork.title}</td>
                      <td className="px-6 py-4 text-sm text-zinc-500">{artwork.artist || "—"}</td>
                      <td className="px-6 py-4 text-sm text-zinc-500">{getGalleryName(artwork.galleryId)}</td>
                      <td className="px-6 py-4 font-mono text-sm text-zinc-400">{artwork.museumObjectId || "—"}</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${artwork.status === "published" ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : "bg-zinc-100 text-zinc-500"}`}>
                          {artwork.status === "published" ? "Publié" : "Brouillon"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleDelete(artwork.id)}
                          className="text-xs text-red-400 transition hover:text-red-600">
                          Supprimer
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
