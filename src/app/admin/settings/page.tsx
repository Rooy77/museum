"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import AdminShell from "@/components/admin/AdminShell";
import { Box, Info } from "lucide-react";

interface Artwork {
  id: string;
  title: string;
  status: string;
  museumObjectId: string;
}

export default function SettingsPage() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArtworks = async () => {
      try {
        const { db } = getFirebase();
        const snap = await getDocs(collection(db, "artworks"));
        setArtworks(
          snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Artwork[]
        );
      } catch (error) {
        console.error("Erreur chargement des emplacements 3D :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArtworks();
  }, []);

  const slots = artworks
    .filter((a) => a.museumObjectId)
    .sort((a, b) => a.museumObjectId.localeCompare(b.museumObjectId));

  return (
    <AdminShell>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-blue-600 sm:text-3xl">
          Emplacements 3D
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Correspondance entre les œuvres et les objets du modèle 3D
        </p>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">Œuvres placées</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Box className="h-4 w-4" />
              </span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{slots.length}</p>
          </div>

          <div className="rounded-2xl bg-blue-600 p-5 text-white ring-1 ring-blue-600 shadow-lg shadow-blue-600/20 lg:col-span-2">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-100">
              <Info className="h-4 w-4" />
              Modèle du musée
            </div>
            <p className="font-mono text-sm">/models/museum-blende.glb</p>
            <p className="mt-2 text-sm text-blue-100">
              Les objets nommés <span className="font-mono">Teleport_*</span>{" "}
              créent les points de navigation. Les œuvres se placent avec le nom
              d&apos;un objet 3D (par exemple <span className="font-mono">Artwork_01</span>).
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">
              Chargement...
            </div>
          ) : slots.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-slate-400">
                Aucun emplacement 3D pour l&apos;instant.
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Ajoute un nom d&apos;objet 3D sur une œuvre pour la placer dans le musée.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400">
                      Emplacement 3D
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400">
                      Œuvre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-slate-400">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => (
                    <tr
                      key={slot.id}
                      className="border-b border-slate-50 transition last:border-0 hover:bg-slate-50/60"
                    >
                      <td className="px-6 py-4 font-mono text-sm text-slate-500">
                        {slot.museumObjectId}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {slot.title}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            slot.status === "published"
                              ? "bg-blue-50 text-blue-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {slot.status === "published" ? "Publié" : "Brouillon"}
                        </span>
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
