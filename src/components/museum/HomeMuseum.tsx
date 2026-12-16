
"use client";

import dynamic from "next/dynamic";

const MuseumScene = dynamic(() => import("./MuseumScene"), {
  ssr: false,
  loading: () => (
    <main className="flex h-screen w-full items-center justify-center bg-[#eeece6]">
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">
          ONEMA MUSEUM
        </p>
        <p className="mt-4 text-sm text-neutral-500">
          Préparation de votre visite...
        </p>
      </div>
    </main>
  ),
});

export default function HomeMuseum() {
  return <MuseumScene />;
}
