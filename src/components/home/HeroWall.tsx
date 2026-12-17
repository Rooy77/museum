
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";

// Cinq cadres de formats différents, accrochés sur une même ligne d'yeux
const FRAMES = [
  { width: "clamp(72px, 13vw, 230px)", ratio: "4 / 5" },
  { width: "clamp(110px, 21vw, 380px)", ratio: "4 / 3" },
  { width: "clamp(64px, 11vw, 200px)", ratio: "2 / 3" },
  { width: "clamp(100px, 19vw, 340px)", ratio: "3 / 2" },
  { width: "clamp(72px, 13vw, 230px)", ratio: "3 / 4" },
];

export default function HeroWall() {
  const [covers, setCovers] = useState<string[]>([]);

  // Les couvertures des œuvres publiées prennent place dans les cadres
  useEffect(() => {
    const load = async () => {
      try {
        const { db } = getFirebase();

        const q = query(
          collection(db, "artworks"),
          where("status", "==", "published")
        );

        const snap = await getDocs(q);
        const urls: string[] = [];

        snap.forEach((d) => {
          const url = d.data().mainImage;
          if (url) urls.push(url);
        });

        setCovers(urls.slice(0, FRAMES.length));
      } catch (error) {
        console.error("Erreur chargement des couvertures:", error);
      }
    };

    load();
  }, []);

  return (
    <main className="site relative min-h-screen overflow-hidden bg-wall flex flex-col">
      <Link
        href="/admin/login"
        className="absolute top-4 right-5 z-10 text-sm text-smoke hover:text-ink underline underline-offset-4"
      >
        Administration
      </Link>

      {/* Le mur */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-[6vw] pt-14">
        <div className="flex items-center justify-center gap-[3vw]">
          {FRAMES.map((frame, i) => (
            <div
              key={i}
              className={`hang shrink-0 bg-frame p-[5px] sm:p-[7px] shadow-[0_18px_28px_-18px_rgba(18,36,29,0.35)] ${
                i >= 3 ? "hidden sm:block" : ""
              }`}
              style={{ width: frame.width, animationDelay: `${i * 110}ms` }}
            >
              <div className="relative bg-label" style={{ aspectRatio: frame.ratio }}>
                {covers[i] && (
                  <Image
                    src={covers[i]}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 22vw, 30vw"
                    className="object-cover"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Marque et entrée */}
      <div className="px-4 sm:px-[4vw] flex flex-col-reverse gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-display font-extrabold leading-[0.78] tracking-[-0.045em] text-ink text-[clamp(5rem,24vw,23rem)] -mb-[0.05em] select-none">
          ONEMA
        </h1>

        <aside className="w-full sm:w-[22rem] shrink-0 bg-label border border-ink/15 rounded-[3px] p-5 sm:mb-[3.5vw]">
          <p className="font-text text-[15px] leading-relaxed text-ink">
            Parcourez la salle à pied ou vue d&apos;en haut, puis approchez-vous d&apos;un
            tableau pour voir toutes ses images.
          </p>
          <Link
            href="/museum"
            className="mt-4 inline-block bg-primaire text-sable font-display font-semibold px-5 py-2.5 rounded-[3px] hover:bg-ink transition-colors"
          >
            Entrer dans le musée
          </Link>
        </aside>
      </div>
    </main>
  );
}
