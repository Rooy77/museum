
"use client";

import { useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

import {
  useMuseumStore,
  type TeleportPoint,
} from "@/stores/museum-store";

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
      if (!object.name.startsWith("Teleport_")) {
        return;
      }

      // Position mondiale de l'objet
      object.getWorldPosition(position);

      // Orientation mondiale de l'objet
      object.getWorldQuaternion(quaternion);

      // Direction vers laquelle le visiteur doit regarder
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

    console.log(
      `${points.length} destination(s) de téléportation détectée(s)`,
      points
    );

    setTeleportPoints(points);

    return () => {
      setTeleportPoints([]);
    };
  }, [scene, setTeleportPoints]);

  return <primitive object={scene} />;
}

useGLTF.preload(MODEL_PATH);
