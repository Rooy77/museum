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
    "w-full px-4 py-2.5 rounded-full border border-[#e4e0d2] bg-[#f7f4ea]/60 text-sm text-[#12241d] placeholder:text-[#7b8b84] focus:border-[#0d3b32] focus:bg-[#fffdf6] focus:outline-none focus:ring-4 focus:ring-[#0d3b32]/10 transition";
  const labelCls = "text-xs font-medium text-[#7b8b84] uppercase tracking-wider block mb-1.5";

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#fffdf6] border border-[#e4e0d2]/80 text-xs text-[#5f726a] mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#2aa692]" />
            <span>Espaces d&apos;exposition</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#12241d]">Galeries</h1>
          <p className="mt-1 text-sm text-[#5f726a]">
            {galleries.length} galerie{galleries.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-[#0d3b32] text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-[#12241d] transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Ajouter une galerie
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-full border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {showForm && (
          <div className="rounded-2xl bg-[#fffdf6] p-6 border border-[#e4e0d2]/70 shadow-2xs">
            <h2 className="mb-4 text-base font-semibold text-[#12241d]">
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
          {galleries.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#5f726a]">Aucune galerie pour l&apos;instant.</p>
              <p className="mt-1 text-xs text-[#7b8b84]">Commence par ajouter une galerie.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e9e5d8] bg-[#f7f4ea]/60">
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">Nom</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">Description</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#7b8b84] uppercase tracking-wider">Slug</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {galleries.map((gallery) => (
                    <tr key={gallery.id} className="border-b border-[#e9e5d8] last:border-0 hover:bg-[#f7f4ea]/60 transition">
                      <td className="px-6 py-4 text-sm font-medium text-[#12241d]">{gallery.name}</td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-[#7b8b84]">
                        {gallery.description || "—"}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-[#7b8b84]">
                        {gallery.name?.toLowerCase().replace(/\s+/g, "-")}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditForm(gallery)}
                          aria-label={`Modifier ${gallery.name}`}
                          title="Modifier"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#5f726a] transition hover:bg-[#efece0] hover:text-[#12241d] mr-2"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(gallery)}
                          aria-label={`Supprimer ${gallery.name}`}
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
