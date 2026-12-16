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
    "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition";
  const labelCls = "text-sm font-medium text-slate-600 block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-600 sm:text-3xl">Galeries</h1>
          <p className="mt-1 text-sm text-slate-400">
            {galleries.length} galerie{galleries.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Ajouter une galerie
        </button>
      </div>

      <div className="space-y-5">
        {showForm && (
          <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/70">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Nouvelle galerie</h2>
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
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70">
          {galleries.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-slate-400">Aucune galerie pour l&apos;instant.</p>
              <p className="mt-1 text-xs text-slate-300">Commence par ajouter une galerie.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400">Nom</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400">Description</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400">Slug</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {galleries.map((gallery) => (
                    <tr key={gallery.id} className="border-b border-slate-50 transition last:border-0 hover:bg-slate-50/60">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{gallery.name}</td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-slate-400">
                        {gallery.description || "—"}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-slate-400">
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
