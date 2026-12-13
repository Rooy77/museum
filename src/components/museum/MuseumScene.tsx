"use client";

import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import MuseumModel from "./MuseumModel";
import CameraController from "./CameraController";
import { useMuseumStore } from "@/stores/museum-store";

export default function MuseumScene() {
  const mode = useMuseumStore((s) => s.mode);
  const toggleMode = useMuseumStore((s) => s.toggleMode);
  const selectedId = useMuseumStore((s) => s.selectedObjectId);
  const selectObject = useMuseumStore((s) => s.selectObject);

  return (
    <div className="relative w-screen h-screen bg-white">
      <Canvas camera={{ fov: 70, position: [0, 7, 11] }}>
        <color attach="background" args={["#ffffff"]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 8, 5]} intensity={1} />
        <Environment preset="apartment" />
        <MuseumModel />
        <CameraController />
      </Canvas>

      <div className="absolute top-4 left-4 flex gap-2">
        <button
          onClick={toggleMode}
          className="bg-black text-white text-sm px-4 py-2.5 rounded-xl"
        >
          {mode === "orbit" ? "Entrer dans le musée" : "Vue d'ensemble"}
        </button>
      </div>

      {mode === "first-person" && (
        <div className="absolute bottom-4 left-4 text-xs text-gray-500 bg-white/80 px-3 py-2 rounded-xl">
          Clic = verrouiller la souris · ZQSD / flèches = marcher · Échap = libérer
        </div>
      )}

      {selectedId && (
        <div className="absolute top-4 right-4 w-72 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs text-gray-400 mb-1">Emplacement</p>
          <p className="font-semibold text-gray-900 mb-3">{selectedId}</p>
          <button
            onClick={() => selectObject(null)}
            className="text-xs text-gray-500 underline"
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
}