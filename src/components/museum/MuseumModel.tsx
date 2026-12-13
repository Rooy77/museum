"use client";

import { useMuseumStore } from "@/stores/museum-store";

const SLOTS = [
  { id: "Artwork_01", position: [-3, 1.6, -4.9] as const },
  { id: "Artwork_02", position: [0, 1.6, -4.9] as const },
  { id: "Artwork_03", position: [3, 1.6, -4.9] as const },
];

export default function MuseumModel() {
  const selectObject = useMuseumStore((s) => s.selectObject);
  const selectedId = useMuseumStore((s) => s.selectedObjectId);

  return (
    <group>
      {/* Sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 12]} />
        <meshStandardMaterial color="#f2f2f2" />
      </mesh>

      {/* Murs */}
      <mesh position={[0, 2, -5]}>
        <boxGeometry args={[14, 4, 0.2]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-7, 2, 0]}>
        <boxGeometry args={[0.2, 4, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[7, 2, 0]}>
        <boxGeometry args={[0.2, 4, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Emplacements d'œuvres (cliquables) */}
      {SLOTS.map((slot) => (
        <mesh
          key={slot.id}
          name={slot.id}
          position={[...slot.position]}
          onClick={(e) => {
            e.stopPropagation();
            selectObject(slot.id);
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          <boxGeometry args={[1.6, 1.1, 0.08]} />
          <meshStandardMaterial
            color={selectedId === slot.id ? "#111111" : "#c9c9c9"}
          />
        </mesh>
      ))}
    </group>
  );
}