"use client";

import { Suspense, useEffect, useState } from "react";
import { useTexture } from "@react-three/drei";
import { collection, getDocs, query, where } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useMuseumStore } from "@/stores/museum-store";
const { scene } = useGLTF("/models/museum-blende.glb");

const SLOTS = [
  { id: "Artwork_01", position: [-3, 1.6, -4.9] as const },
  { id: "Artwork_02", position: [0, 1.6, -4.9] as const },
  { id: "Artwork_03", position: [3, 1.6, -4.9] as const },
];

// Zone max occupée par la peinture à l'intérieur du cadre
const MAX_W = 1.5;
const MAX_H = 1.0;

function Painting({ url }: { url: string }) {
  const texture = useTexture(url);
  const img = texture.image as { width: number; height: number };
  const ratio = img.width / img.height;

  // On garde les proportions de la photo, sans la déformer
  let w = MAX_W;
  let h = w / ratio;
  if (h > MAX_H) {
    h = MAX_H;
    w = h * ratio;
  }

  return (
    <mesh position={[0, 0, 0.045]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export default function MuseumModel() {
  const selectObject = useMuseumStore((s) => s.selectObject);
  const selectedId = useMuseumStore((s) => s.selectedObjectId);
  const [images, setImages] = useState<Record<string, string>>({});

  // Charge les œuvres publiées : emplacement 3D -> image de couverture
  useEffect(() => {
    const load = async () => {
      try {
        const { db } = getFirebase();
        const q = query(collection(db, "artworks"), where("status", "==", "published"));
        const snap = await getDocs(q);
        const map: Record<string, string> = {};
        snap.forEach((d) => {
          const data = d.data();
          if (data.museumObjectId && data.mainImage) {
            map[data.museumObjectId] = data.mainImage;
          }
        });
        setImages(map);
      } catch (error) {
        console.error("Erreur chargement des œuvres:", error);
      }
    };
    load();
  }, []);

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

      {/* Cadres cliquables */}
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
            color={selectedId === slot.id ? "#111111" : "#2a2a2a"}
          />

          {/* La photo est enfant du cadre : cliquer dessus sélectionne bien l'emplacement */}
          {images[slot.id] && (
            <Suspense fallback={null}>
              <Painting url={images[slot.id]} />
            </Suspense>
          )}
        </mesh>
      ))}
    </group>
  );
}
