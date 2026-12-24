"use client";

import { useCallback, useEffect, useState } from "react";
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
import { Pencil, Plus, Trash2 } from "lucide-react";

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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchGalleries = useCallback(async () => {
    try {
      setError("");
      const { db } = getFirebase();
      const snap = await getDocs(collection(db, "galleries"));
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Gallery[];
      setGalleries(data);
    } catch (err) {
      console.error("Erreur chargement des galeries :", err);
      setError(
        "Impossible de charger les galeries. Vérifie ta connexion et tes autorisations Firestore."
      );
    }
  }, []);

  useEffect(() => {
    void fetchGalleries();
  }, [fetchGalleries]);

  const openCreateForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setShowForm(!showForm || editingId !== null);
    setError("");
  };

  const openEditForm = (gallery: Gallery) => {
    setEditingId(gallery.id);
    setName(gallery.name || "");
    setDescription(gallery.description || "");
    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setDescription("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const { db } = getFirebase();
      const payload = {
        name: name.trim(),
        description,
        slug: name.trim().toLowerCase().replace(/\s+/g, "-"),
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "galleries", editingId), payload);
      } else {
        await addDoc(collection(db, "galleries"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      closeForm();
      await fetchGalleries();
    } catch (err) {
      console.error("Erreur enregistrement galerie :", err);
      setError(
        "Impossible d'enregistrer cette galerie. Vérifie ta connexion et tes règles Firestore."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (gallery: Gallery) => {
    if (
      !confirm(
        `Supprimer la galerie « ${gallery.name} » ? Cette action est définitive.`
      )
    )
      return;

    try {
      setError("");
      const { db } = getFirebase();
      await deleteDoc(doc(db, "galleries", gallery.id));

      if (editingId === gallery.id) closeForm();

      await fetchGalleries();
    } catch (err) {
      console.error("Erreur suppression galerie :", err);
      setError("Impossible de supprimer cette galerie.");
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 rounded-full border border-[#e5e5e5] bg-[#fafafa] text-sm text-[#000000] placeholder:text-[#8a8a8a] focus:border-[#000000] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#000000]/10 transition";
  const labelCls = "text-xs font-medium text-[#8a8a8a] uppercase tracking-wider block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#e5e5e5]/80 text-xs text-[#666666] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#000000]" />
            <span>Espaces d&apos;exposition</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-light tracking-tight text-[#000000]">Galeries</h1>
          <p className="mt-1 text-sm text-[#666666]">
            {galleries.length} galerie{galleries.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-[#000000] text-white text-sm font-light px-4 py-2.5 rounded-full hover:bg-[#333333] transition"
        >
          <Plus className="w-4 h-4" />
          Ajouter une galerie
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
            <h2 className="mb-4 text-base font-light text-[#000000]">
              {editingId ? "Modifier la galerie" : "Nouvelle galerie"}
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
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
          {galleries.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#666666]">Aucune galerie pour l&apos;instant.</p>
              <p className="mt-1 text-xs text-[#8a8a8a]">Commence par ajouter une galerie.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#eeeeee] bg-[#fafafa]">
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">Nom</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">Description</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">Slug</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {galleries.map((gallery) => (
                    <tr key={gallery.id} className="border-b border-[#eeeeee] last:border-0 hover:bg-[#f0f0f0]/60 transition">
                      <td className="px-6 py-4 text-sm font-light text-[#000000]">{gallery.name}</td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-[#8a8a8a]">
                        {gallery.description || "—"}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-[#8a8a8a]">
                        {gallery.name?.toLowerCase().replace(/\s+/g, "-")}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditForm(gallery)}
                          aria-label={`Modifier ${gallery.name}`}
                          title="Modifier"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#666666] transition hover:bg-[#e5e5e5] hover:text-[#000000] mr-2"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(gallery)}
                          aria-label={`Supprimer ${gallery.name}`}
                          title="Supprimer"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#8a8a8a] transition hover:bg-[#f0f0f0] hover:text-black"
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
