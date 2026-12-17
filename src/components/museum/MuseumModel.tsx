
"use client";

import { useEffect, useState } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { collection, getDocs, query, where } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useMuseumStore } from "@/stores/museum-store";
import { MUSEUM_SLOTS, slotIdFromObject } from "@/lib/museum-slots";

const MODEL_URL = "/models/museum.glb";

// Le fichier du designer est en centimètres, la scène en mètres
const MODEL_SCALE = 0.01;

// Recherche de la toile dans chaque emplacement 3D
function findImageMesh(node: THREE.Object3D): THREE.Mesh | null {
  for (const child of node.children) {
    if (
      child.name.toLowerCase().startsWith("image") &&
      (child as THREE.Mesh).isMesh
    ) {
      return child as THREE.Mesh;
    }
  }
  return null;
}

export default function MuseumModel() {
  const { scene } = useGLTF(MODEL_URL);

  const selectObject = useMuseumStore((s) => s.selectObject);

  const [images, setImages] = useState<Record<string, string>>({});

  // Chargement des œuvres publiées depuis Firebase
  useEffect(() => {
    let cancelled = false;

    const loadArtworks = async () => {
      try {
        // Initialisation Firebase uniquement dans le navigateur
        const { db } = getFirebase();

        const q = query(
          collection(db, "artworks"),
          where("status", "==", "published")
        );

        const snap = await getDocs(q);

        const map: Record<string, string> = {};

        snap.forEach((d) => {
          const data = d.data();

          if (data.museumObjectId && data.mainImage) {
            map[data.museumObjectId] = data.mainImage;
          }
        });

        if (!cancelled) {
          setImages(map);
        }
      } catch (error) {
        console.error("Erreur chargement des œuvres :", error);
      }
    };

    loadArtworks();

    return () => {
      cancelled = true;
    };
  }, []);

  // Application des images sur les toiles du musée
  useEffect(() => {
    scene.updateWorldMatrix(true, true);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const created: THREE.Texture[] = [];
    let cancelled = false;

    MUSEUM_SLOTS.forEach(({ id }) => {
      const node = scene.getObjectByName(id);
      const mesh = node ? findImageMesh(node) : null;

      if (!mesh) return;

      if (!mesh.userData.originalMaterial) {
        mesh.userData.originalMaterial = mesh.material;
      }

      const url = images[id];

      if (!url) {
        mesh.material = mesh.userData.originalMaterial;
        return;
      }

      const size = new THREE.Box3()
        .setFromObject(mesh)
        .getSize(new THREE.Vector3());

      const planeAspect = Math.max(size.x, size.z) / size.y;

      loader.load(
        url,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }

          tex.flipY = false;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;

          const img = tex.image as {
            width: number;
            height: number;
          };

          const texAspect = img.width / img.height;

          if (texAspect > planeAspect) {
            tex.repeat.x = planeAspect / texAspect;
            tex.offset.x = (1 - tex.repeat.x) / 2;
          } else {
            tex.repeat.y = texAspect / planeAspect;
            tex.offset.y = (1 - tex.repeat.y) / 2;
          }

          created.push(tex);

          mesh.material = new THREE.MeshBasicMaterial({
            map: tex,
            toneMapped: false,
            side: THREE.DoubleSide,
          });
        },
        undefined,
        (error) => {
          console.error(`Erreur chargement image ${id}:`, error);
        }
      );
    });

    return () => {
      cancelled = true;
      created.forEach((t) => t.dispose());
    };
  }, [scene, images]);

  return (
    <primitive
      object={scene}
      scale={MODEL_SCALE}
      onClick={(e: {
        stopPropagation: () => void;
        object: THREE.Object3D;
      }) => {
        const id = slotIdFromObject(e.object);

        if (id) {
          e.stopPropagation();
          selectObject(id);
        }
      }}
      onPointerOver={(e: { object: THREE.Object3D }) => {
        if (slotIdFromObject(e.object)) {
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    />
  );
}

useGLTF.preload(MODEL_URL);
