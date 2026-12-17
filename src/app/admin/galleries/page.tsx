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
import { Plus } from "lucide-react";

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

  const inputCls =
    "w-full px-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5 transition";
  const labelCls = "text-xs font-medium text-zinc-400 uppercase tracking-wider block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-zinc-200/80 text-xs text-zinc-500 mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Espaces d&apos;exposition</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-950">Galeries</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {galleries.length} galerie{galleries.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-zinc-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-800 transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Ajouter une galerie
        </button>
      </div>

      <div className="space-y-5">
        {showForm && (
          <div className="rounded-2xl bg-white p-6 border border-zinc-200/70 shadow-2xs">
            <h2 className="mb-4 text-base font-semibold text-zinc-950">Nouvelle galerie</h2>
            <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4">
              <div>
                <label className={labelCls}>Nom</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Galerie contemporaine"
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Courte description de la galerie..."
                  rows={3}
                  className={`${inputCls} resize-none`}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-zinc-800 disabled:opacity-50"
                >
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-zinc-600 border border-zinc-200 transition hover:bg-zinc-50"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-white border border-zinc-200/70 shadow-2xs">
          {galleries.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-zinc-500">Aucune galerie pour l&apos;instant.</p>
              <p className="mt-1 text-xs text-zinc-400">Commence par ajouter une galerie.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/50">
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Nom</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Slug</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {galleries.map((gallery) => (
                    <tr key={gallery.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/60 transition">
                      <td className="px-6 py-4 text-sm font-medium text-zinc-950">{gallery.name}</td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-zinc-400">
                        {gallery.description || "—"}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-zinc-400">
                        {gallery.name?.toLowerCase().replace(/\s+/g, "-")}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(gallery.id)}
                          className="text-xs text-red-400 transition hover:text-red-600"
                        >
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
