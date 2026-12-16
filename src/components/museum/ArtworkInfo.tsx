"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { collection, getDocs, query, where } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useMuseumStore } from "@/stores/museum-store";

interface ArtworkData {
  title: string;
  artist?: string;
  year?: number;
  category?: string;
  description: string;
  mainImage?: string;
  images?: string[];
  materials?: string;
  dimensions?: string;
}

export default function ArtworkInfo() {
  const selectedId = useMuseumStore((s) => s.selectedObjectId);
  const selectObject = useMuseumStore((s) => s.selectObject);
  const [artwork, setArtwork] = useState<ArtworkData | null>(null);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(0);

  // Couverture en premier, puis le reste de la série
  const slides = artwork
    ? ([artwork.mainImage, ...(artwork.images ?? [])].filter(Boolean) as string[])
    : [];

  const close = useCallback(() => selectObject(null), [selectObject]);
  const total = slides.length;
  const next = useCallback(() => setIndex((i) => (total ? (i + 1) % total : 0)), [total]);
  const prev = useCallback(
    () => setIndex((i) => (total ? (i - 1 + total) % total : 0)),
    [total]
  );

  // Chargement de l'œuvre publiée liée à l'emplacement
  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setArtwork(null);
      setIndex(0);
      try {
        const { db } = getFirebase();
        const q = query(
          collection(db, "artworks"),
          where("museumObjectId", "==", selectedId),
          where("status", "==", "published")
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          setArtwork(snap.empty ? null : (snap.docs[0].data() as ArtworkData));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  // Clavier : flèches pour naviguer, Échap pour fermer
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, close, next, prev]);

  if (!selectedId) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={close}
    >
      <div
        className="relative bg-white rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col md:flex-row overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 text-gray-700 text-lg leading-none hover:bg-white shadow"
          aria-label="Fermer"
        >
          ×
        </button>

        {loading && (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
            Chargement...
          </div>
        )}

        {!loading && !artwork && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <p className="text-xs text-gray-400 mb-1">Emplacement</p>
            <p className="font-semibold text-gray-900 mb-2">{selectedId}</p>
            <p className="text-sm text-gray-400">Aucune œuvre publiée ici pour l&apos;instant.</p>
          </div>
        )}

        {!loading && artwork && (
          <>
            {/* Visionneuse */}
            <div className="flex-1 min-h-0 flex flex-col bg-neutral-100">
              <div className="relative flex-1 min-h-0">
                {slides.length > 0 ? (
                  <Image
                    key={slides[index]}
                    src={slides[index]}
                    alt={`${artwork.title} (${index + 1}/${slides.length})`}
                    fill
                    sizes="(min-width: 768px) 65vw, 100vw"
                    className="object-contain"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
                    Pas d&apos;image
                  </div>
                )}

                {slides.length > 1 && (
                  <>
                    <button
                      onClick={prev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow text-xl"
                      aria-label="Image précédente"
                    >
                      ‹
                    </button>
                    <button
                      onClick={next}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow text-xl"
                      aria-label="Image suivante"
                    >
                      ›
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs bg-black/60 text-white px-3 py-1 rounded-full">
                      {index + 1} / {slides.length}
                    </div>
                  </>
                )}
              </div>

              {slides.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto bg-white border-t border-gray-100">
                  {slides.map((url, i) => (
                    <button
                      key={url}
                      onClick={() => setIndex(i)}
                      className={`shrink-0 rounded-lg overflow-hidden ring-2 transition ${
                        i === index ? "ring-black" : "ring-transparent opacity-60 hover:opacity-100"
                      }`}
                      aria-label={`Voir l'image ${i + 1}`}
                    >
                      <Image
                        src={url}
                        alt=""
                        width={80}
                        height={80}
                        className="w-16 h-16 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Informations */}
            <div className="w-full md:w-96 shrink-0 overflow-y-auto p-6 border-t md:border-t-0 md:border-l border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900 pr-8">{artwork.title}</h2>
              <p className="text-sm text-gray-500 mt-1 mb-4">
                {[artwork.artist, artwork.year || null].filter(Boolean).join(" · ")}
              </p>
              <p className="text-sm text-gray-700 whitespace-pre-line">{artwork.description}</p>

              {(artwork.category || artwork.materials || artwork.dimensions) && (
                <dl className="text-xs text-gray-500 space-y-1 border-t border-gray-100 mt-5 pt-4">
                  {artwork.category && <div>Catégorie : {artwork.category}</div>}
                  {artwork.materials && <div>Matériaux : {artwork.materials}</div>}
                  {artwork.dimensions && <div>Dimensions : {artwork.dimensions}</div>}
                </dl>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
