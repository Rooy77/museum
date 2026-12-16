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

interface Gallery {
  id: string;
  name: string;
  description: string;
}

export default function GalleriesPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchGalleries = async () => {
    const { db } = getFirebase();
    const snap = await getDocs(collection(db, "galleries"));
    const data = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Gallery[];
    setGalleries(data);
  };

  useEffect(() => {
    fetchGalleries();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { db } = getFirebase();
    await addDoc(collection(db, "galleries"), {
      name,
      description,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setName("");
    setDescription("");
    setShowForm(false);
    setLoading(false);
    fetchGalleries();
  };

  const handleDelete = async (id: string) => {
    const { db } = getFirebase();
    await deleteDoc(doc(db, "galleries", id));
    fetchGalleries();
  };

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
            { label: "Œuvres", href: "/admin/artworks" },
            { label: "Galeries", href: "/admin/galleries", active: true },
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

      <main className="ml-56 flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Galeries</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {galleries.length} galerie{galleries.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-black text-white text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition"
          >
            + Ajouter une galerie
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Nouvelle galerie</h2>
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Nom</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Galerie contemporaine"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Courte description de la galerie..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 transition resize-none"
                />
              </div>
              <div className="flex gap-3">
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

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {galleries.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-400 text-sm">Aucune galerie pour l&apos;instant.</p>
              <p className="text-gray-300 text-xs mt-1">Commence par ajouter une galerie.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Nom</th>
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Description</th>
                  <th className="text-left text-xs font-medium text-gray-400 px-6 py-4">Slug</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody>
                {galleries.map((gallery) => (
                  <tr key={gallery.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{gallery.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-400 max-w-xs truncate">
                      {gallery.description || "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400 font-mono">
                      {gallery.name?.toLowerCase().replace(/\s+/g, "-")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(gallery.id)}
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
