
"use client";

import { useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useMuseumStore, type TeleportPoint } from "@/stores/museum-store";

const MODEL_PATH = "/models/museum-blende.glb";

export default function MuseumLoader() {
  const { scene } = useGLTF(MODEL_PATH);
  const setTeleportPoints = useMuseumStore(
    (state) => state.setTeleportPoints
  );

  useEffect(() => {
    scene.updateMatrixWorld(true);

    const points: TeleportPoint[] = [];

    const position = new THREE.Vector3();
    const direction = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();

    scene.traverse((object) => {
      if (!object.name.startsWith("Teleport_")) return;

      object.getWorldPosition(position);
      object.getWorldQuaternion(quaternion);

      direction
        .set(0, 0, -1)
        .applyQuaternion(quaternion)
        .normalize();

      const id = object.name;

      points.push({
        id,
        label: id
          .replace("Teleport_", "")
          .replaceAll("_", " "),
        position: [
          position.x,
          position.y,
          position.z,
        ],
        direction: [
          direction.x,
          direction.y,
          direction.z,
        ],
      });
    });

    setTeleportPoints(points);

    return () => {
      setTeleportPoints([]);
    };
  }, [scene, setTeleportPoints]);

  return <primitive object={scene} />;
}

useGLTF.preload(MODEL_PATH);
