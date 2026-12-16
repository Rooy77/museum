"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseumStore } from "@/stores/museum-store";

function findArtworkId(obj: THREE.Object3D | null): string | null {
  let current = obj;
  while (current) {
    if (current.name.startsWith("Artwork_")) return current.name;
    current = current.parent;
  }
  return null;
}

export default function CenterPicker() {
  const { camera, scene, gl } = useThree();
  const mode = useMuseumStore((s) => s.mode);
  const selectObject = useMuseumStore((s) => s.selectObject);

  useEffect(() => {
    if (mode !== "first-person") return;

    const raycaster = new THREE.Raycaster();
    raycaster.far = 6; // on ne peut cliquer que sur une œuvre proche

    const onClick = () => {
      if (document.pointerLockElement !== gl.domElement) return;
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        const id = findArtworkId(hit.object);
        if (id) {
          selectObject(id);
          document.exitPointerLock(); // libère la souris pour utiliser la modale
          return;
        }
      }
    };

    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [mode, camera, scene, gl, selectObject]);

  return null;
}
