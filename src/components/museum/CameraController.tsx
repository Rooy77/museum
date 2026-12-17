
"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  PointerLockControls,
} from "@react-three/drei";
import * as THREE from "three";

import { useMuseumStore } from "@/stores/museum-store";

const SPEED = 2.0;
const EYE_HEIGHT = 1.65;

// Position de départ
const SPAWN = { x: 4.2, z: 1.55 };
const LOOK_AT = { x: -3, z: 1.55 };

// Limites de la salle actuelle
const HALL = {
  minX: -4.4,
  maxX: 4.4,
  minZ: -1.83,
  maxZ: 1.83,
};

// Zone interdite autour des bancs
const ROPE = {
  minX: -3.92,
  maxX: 3.8,
  minZ: -1.31,
  maxZ: 1.32,
};

function isBlocked(x: number, z: number) {
  if (
    x < HALL.minX ||
    x > HALL.maxX ||
    z < HALL.minZ ||
    z > HALL.maxZ
  ) {
    return true;
  }

  return (
    x > ROPE.minX &&
    x < ROPE.maxX &&
    z > ROPE.minZ &&
    z < ROPE.maxZ
  );
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export default function CameraController() {
  const mode = useMuseumStore((s) => s.mode);
  const selectedId = useMuseumStore((s) => s.selectedObjectId);

  const teleportTarget = useMuseumStore(
    (s) => s.teleportTarget
  );

  const clearTeleportTarget = useMuseumStore(
    (s) => s.clearTeleportTarget
  );

  const { camera } = useThree();

  const keys = useRef<Record<string, boolean>>({});
  const isTeleporting = useRef(false);

  // Gestion du clavier
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };

    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const clearKeys = () => {
      keys.current = {};
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clearKeys);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clearKeys);
    };
  }, []);

  // Position initiale selon le mode
  useEffect(() => {
    if (mode === "first-person") {
      camera.position.set(
        SPAWN.x,
        EYE_HEIGHT,
        SPAWN.z
      );

      camera.lookAt(
        LOOK_AT.x,
        EYE_HEIGHT,
        LOOK_AT.z
      );
    } else {
      camera.position.set(4.2, 2.6, 1.6);
      camera.lookAt(0, 1.6, 0);
    }

    keys.current = {};
  }, [mode, camera]);

  // Téléportation
  useEffect(() => {
    if (!teleportTarget) return;

    isTeleporting.current = true;

    const [x, y, z] = teleportTarget.position;
    const [dx, , dz] = teleportTarget.direction;

    // Position du visiteur : marqueur au sol + hauteur des yeux
    camera.position.set(
      x,
      y + EYE_HEIGHT,
      z
    );

    // Orientation horizontale
    const direction = new THREE.Vector3(dx, 0, dz);

    if (direction.lengthSq() < 0.0001) {
      direction.set(0, 0, -1);
    }

    direction.normalize();

    const target = camera.position.clone().add(direction);

    camera.lookAt(target);
    camera.updateMatrixWorld(true);

    keys.current = {};

    console.log(
      "Téléportation vers :",
      teleportTarget.label
    );

    clearTeleportTarget();

    // Laisse la caméra et les contrôles se synchroniser
    requestAnimationFrame(() => {
      isTeleporting.current = false;
    });
  }, [teleportTarget, camera, clearTeleportTarget]);

  // Déplacement
  useFrame((_, delta) => {
    if (isTeleporting.current) return;

    // Mode orbit
    if (mode === "orbit") {
      camera.position.x = clamp(
        camera.position.x,
        -4.5,
        4.5
      );

      camera.position.y = clamp(
        camera.position.y,
        0.4,
        3.4
      );

      camera.position.z = clamp(
        camera.position.z,
        -1.9,
        1.9
      );

      return;
    }

    // Bloquer le déplacement si une œuvre est ouverte
    if (selectedId) return;

    const k = keys.current;

    const direction = new THREE.Vector3();

    camera.getWorldDirection(direction);
    direction.y = 0;

    if (direction.lengthSq() === 0) return;

    direction.normalize();

    const right = new THREE.Vector3()
      .crossVectors(direction, camera.up)
      .normalize();

    const move = new THREE.Vector3();

    // Avant / arrière
    if (k.KeyW || k.ArrowUp || k.KeyZ) {
      move.add(direction);
    }

    if (k.KeyS || k.ArrowDown) {
      move.sub(direction);
    }

    // Gauche / droite
    if (k.KeyD || k.ArrowRight) {
      move.add(right);
    }

    if (k.KeyA || k.ArrowLeft || k.KeyQ) {
      move.sub(right);
    }

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(
        SPEED * Math.min(delta, 0.05)
      );

      const { x, z } = camera.position;

      // Déplacement complet
      if (!isBlocked(x + move.x, z + move.z)) {
        camera.position.x += move.x;
        camera.position.z += move.z;
      }

      // Glissement horizontal
      else if (!isBlocked(x + move.x, z)) {
        camera.position.x += move.x;
      }

      // Glissement vertical
      else if (!isBlocked(x, z + move.z)) {
        camera.position.z += move.z;
      }
    }

    camera.position.y = EYE_HEIGHT;
  });

  // Contrôles
  if (mode === "first-person") {
    return selectedId ? null : (
      <PointerLockControls />
    );
  }

  return (
    <OrbitControls
      makeDefault
      target={[0, 1.6, 0]}
      enablePan={false}
      minDistance={1.5}
      maxDistance={5.5}
      maxPolarAngle={Math.PI * 0.52}
    />
  );
}
