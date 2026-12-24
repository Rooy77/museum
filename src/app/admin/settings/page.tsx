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
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#e5e5e5]/80 text-xs text-[#666666] mb-3">
          <span className="w-2 h-2 rounded-full bg-[#000000]" />
          <span>Exposition 3D</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-light tracking-tight text-[#000000]">
          Emplacements 3D
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Correspondance entre les œuvres et les objets du modèle 3D
        </p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 border border-[#e5e5e5]/70">
            <div className="mb-4 flex items-start justify-between">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f0f0] text-[#000000]">
                <Box className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs font-medium text-[#8a8a8a] uppercase tracking-wider mb-1">
              Œuvres placées
            </p>
            <p className="text-3xl font-semibold tracking-tight text-[#000000]">
              {loading ? "—" : slots.length}
            </p>
            <p className="text-xs text-[#8a8a8a] mt-2">
              Objets du modèle associés à une œuvre
            </p>
          </div>

          <div className="bg-[#000000] text-white rounded-2xl p-6 flex flex-col justify-between lg:col-span-2">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs uppercase tracking-widest text-[#8a8a8a]">
                  Modèle du musée
                </span>
                <Info className="w-4 h-4 text-[#8a8a8a]" />
              </div>
              <p className="font-mono text-sm text-white">/models/museum.glb</p>
              <p className="mt-3 text-xs text-[#8a8a8a] leading-relaxed">
                Les objets nommés <span className="font-mono text-[#e5e5e5]">Teleport_*</span>{" "}
                créent les points de navigation. Les œuvres se placent avec le
                nom d&apos;un objet 3D (par exemple{" "}
                <span className="font-mono text-[#e5e5e5]">ArtWork_01_1</span>).
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl bg-white border border-[#e5e5e5]/70">
          {loading ? (
            <div className="p-12 text-center text-sm text-[#8a8a8a]">
              Chargement...
            </div>
          ) : slots.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#666666]">
                Aucun emplacement 3D pour l&apos;instant.
              </p>
              <p className="mt-1 text-xs text-[#8a8a8a]">
                Ajoute un nom d&apos;objet 3D sur une œuvre pour la placer dans le musée.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#eeeeee] bg-[#fafafa]">
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Emplacement 3D
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Œuvre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#8a8a8a] uppercase tracking-wider">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => (
                    <tr
                      key={slot.id}
                      className="border-b border-[#eeeeee] last:border-0 hover:bg-[#f0f0f0]/60 transition"
                    >
                      <td className="px-6 py-4 font-mono text-sm text-[#666666]">
                        {slot.museumObjectId}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-[#000000]">
                        {slot.title}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            slot.status === "published"
                              ? "bg-black text-white border border-black"
                              : "bg-[#f0f0f0] text-[#666666]"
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
