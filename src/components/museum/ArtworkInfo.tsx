"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  // Animation d’ouverture et de fermeture : la fiche reste affichée le temps de la fermeture
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const lastId = useRef<string | null>(null);
  if (selectedId) lastId.current = selectedId;
  const currentId = selectedId ?? lastId.current;

  useEffect(() => {
    if (selectedId) {
      setVisible(true);
      setClosing(false);
      return;
    }
    if (!visible) return;
    setClosing(true);
    const t = window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 230);
    return () => window.clearTimeout(t);
  }, [selectedId, visible]);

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

  if (!visible) return null;

  const ready = !loading && artwork;
  const byline = artwork
    ? [artwork.artist, artwork.year || null].filter(Boolean).join(", ")
    : "";
  const details = artwork
    ? ([
        ["Catégorie", artwork.category],
        ["Matériaux", artwork.materials],
        ["Dimensions", artwork.dimensions],
      ].filter(([, value]) => value) as [string, string][])
    : [];

  return (
    <div
      className={`site fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 ${
        closing ? "modal-out" : "modal-in"
      }`}
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={artwork?.title ?? "Œuvre"}
        onClick={(e) => e.stopPropagation()}
        className={`${
          closing ? "modal-out" : "modal-in"
        } overflow-hidden rounded-[4px] shadow-2xl ${
          ready
            ? "w-full max-w-6xl h-[90vh] md:h-[86vh] grid grid-rows-[minmax(0,1fr)_minmax(0,0.9fr)] md:grid-rows-1 md:grid-cols-[minmax(0,1fr)_380px]"
            : "w-full max-w-sm bg-label p-8"
        }`}
      >
        {loading && <p className="font-text text-ink">Ouverture de l&apos;œuvre…</p>}

        {!loading && !artwork && (
          <div>
            <p className="font-display font-bold text-xl text-ink">Cet emplacement est vide.</p>
            <p className="mt-2 font-text text-smoke leading-relaxed">
              Aucune œuvre publiée n&apos;est liée à {currentId} pour le moment.
            </p>
            <button
              onClick={close}
              autoFocus
              className="mt-5 bg-ink text-label font-display font-semibold px-4 py-2 rounded-[3px] hover:bg-primaire transition-colors"
            >
              Fermer
            </button>
          </div>
        )}

        {ready && (
          <>
            {/* Visionneuse : fond sombre pour laisser les couleurs de l'œuvre parler */}
            <div className="flex flex-col min-h-0 bg-ink">
              <div className="relative flex-1 min-h-0">
                {total > 0 ? (
                  <div className="absolute inset-4 sm:inset-8">
                    <Image
                      key={slides[index]}
                      src={slides[index]}
                      alt={`${artwork.title}, image ${index + 1} sur ${total}`}
                      fill
                      sizes="(min-width: 768px) 65vw, 100vw"
                      className="object-contain"
                      priority
                    />
                  </div>
                ) : (
                  <p className="absolute inset-0 flex items-center justify-center font-text text-label/70">
                    Cette œuvre n&apos;a pas encore d&apos;image.
                  </p>
                )}

                {total > 1 && (
                  <>
                    <button
                      onClick={prev}
                      aria-label="Image précédente"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-[3px] border border-label/30 text-label text-2xl leading-none hover:bg-label hover:text-ink transition-colors"
                    >
                      ‹
                    </button>
                    <button
                      onClick={next}
                      aria-label="Image suivante"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-[3px] border border-label/30 text-label text-2xl leading-none hover:bg-label hover:text-ink transition-colors"
                    >
                      ›
                    </button>
                    <p className="absolute bottom-3 left-4 font-display text-sm tabular-nums text-label/80">
                      {index + 1} sur {total}
                    </p>
                  </>
                )}
              </div>

              {total > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto border-t border-label/15">
                  {slides.map((url, i) => (
                    <button
                      key={url}
                      onClick={() => setIndex(i)}
                      aria-label={`Voir l'image ${i + 1}`}
                      aria-current={i === index}
                      className={`shrink-0 transition-opacity ${
                        i === index
                          ? "ring-2 ring-safran ring-offset-2 ring-offset-ink"
                          : "opacity-55 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={url}
                        alt=""
                        width={80}
                        height={80}
                        className="w-14 h-14 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cartel */}
            <div className="bg-label overflow-y-auto p-6 sm:p-8">
              <button
                onClick={close}
                autoFocus
                className="ml-auto block text-sm text-smoke hover:text-ink underline underline-offset-4"
              >
                Fermer
              </button>

              <h2 className="mt-4 font-display font-bold text-3xl leading-[1.05] tracking-tight text-ink">
                {artwork.title}
              </h2>
              {byline && <p className="mt-2 font-text italic text-smoke">{byline}</p>}

              <p className="mt-6 max-w-prose font-text text-[17px] leading-[1.7] text-ink/90 whitespace-pre-line">
                {artwork.description}
              </p>

              {details.length > 0 && (
                <dl className="mt-8 border-t border-ink/15 pt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  {details.map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-smoke">{label}</dt>
                      <dd className="text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
