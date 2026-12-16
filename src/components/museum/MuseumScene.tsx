
"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";

import MuseumLoader from "./engine/MuseumLoader";
import CameraController from "./CameraController";
import CenterPicker from "./CenterPicker";
import ArtworkInfo from "./ArtworkInfo";
import TeleportMenu from "./navigation/TeleportMenu";

export default function MuseumScene() {
  return (
    <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#171715]">
      <Canvas
        camera={{
          fov: 70,
          near: 0.1,
          far: 1000,
          position: [0, 1.7, 4],
        }}
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#171715"]} />

        <ambientLight intensity={0.6} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={1.2}
          castShadow
        />

        <Environment preset="apartment" />

        <Suspense fallback={null}>
          <MuseumLoader />
        </Suspense>

        <CameraController />
        <CenterPicker />
      </Canvas>

      <TeleportMenu />

      <ArtworkInfo />
    </main>
  );
}
