"use client";

import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import MuseumModel from "./MuseumModel";
import CameraController from "./CameraController";
import CenterPicker from "./CenterPicker";
import ArtworkInfo from "./ArtworkInfo";
import { useMuseumStore, type CameraMode } from "@/stores/museum-store";

const MODES: { value: CameraMode; label: string }[] = [
  { value: "orbit", label: "Vue d'ensemble" },
  { value: "first-person", label: "Visite à pied" },
];

const kbd =
  "inline-block min-w-[1.4rem] text-center px-1 mx-px rounded-[2px] border border-ink/25 bg-white font-display text-xs leading-5";

export default function MuseumScene() {
  const mode = useMuseumStore((s) => s.mode);
  const setMode = useMuseumStore((s) => s.setMode);

  return (
    <div className="site relative w-screen h-screen bg-wall">
      <h1 className="sr-only">Musée virtuel en 3D — Plachiki Museum</h1>
      <Canvas camera={{ fov: 70, position: [0, 7, 11] }}>
        <color attach="background" args={["#f7f4ea"]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 8, 5]} intensity={1} />
        <Environment preset="apartment" />
        <MuseumModel />
        <CameraController />
        <CenterPicker />
      </Canvas>

      {/* Marque et choix du mode */}
      <div className="absolute top-4 left-4 flex items-stretch gap-2">
        <Link
          href="/"
          className="flex items-center bg-label border border-ink/15 rounded-full px-4 py-2 font-display font-extrabold tracking-tight text-ink hover:text-primaire transition-colors"
        >
          Plachiki
        </Link>

        <div
          role="group"
          aria-label="Mode de visite"
          className="flex bg-label border border-ink/15 rounded-full p-1"
        >
          {MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => setMode(m.value)}
              aria-pressed={mode === m.value}
              className={`px-4 py-2 rounded-full text-sm font-display font-medium transition-colors ${
                mode === m.value ? "bg-safran text-primaire" : "text-smoke hover:text-ink"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Viseur central */}
      {mode === "first-person" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-3.5 h-3.5 rounded-full border-2 border-ink/80 ring-1 ring-white/90" />
        </div>
      )}

      {/* Aide, à la manière d'un cartel */}
      <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md bg-label/95 border border-ink/15 rounded-[3px] px-4 py-3 font-text text-[14px] leading-relaxed text-ink">
        {mode === "orbit" ? (
          <p>
            Faites glisser pour tourner autour de la salle, molette pour zoomer. Cliquez
            sur un tableau pour l&apos;ouvrir.
          </p>
        ) : (
          <p>
            Cliquez dans la salle pour regarder autour de vous, puis marchez avec{" "}
            <kbd className={kbd}>Z</kbd>
            <kbd className={kbd}>Q</kbd>
            <kbd className={kbd}>S</kbd>
            <kbd className={kbd}>D</kbd> ou les flèches. Visez un tableau et cliquez pour
            l&apos;ouvrir. <kbd className={kbd}>Échap</kbd> rend la souris.
          </p>
        )}
      </div>

      <ArtworkInfo />
    </div>
  );
}
