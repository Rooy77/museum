
"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { useMuseumStore } from "@/stores/museum-store";

const SPEED = 4;

export default function CameraController() {
  const mode = useMuseumStore((s) => s.mode);
  const selectedId = useMuseumStore((s) => s.selectedObjectId);
  const teleportTarget = useMuseumStore((s) => s.teleportTarget);
  const clearTeleportTarget = useMuseumStore(
    (s) => s.clearTeleportTarget
  );

  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };

    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const resetKeys = () => {
      keys.current = {};
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", resetKeys);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", resetKeys);
    };
  }, []);

  // Position de départ selon le mode
  useEffect(() => {
    if (mode === "first-person") {
      camera.position.set(0, 1.7, 4);
      camera.lookAt(0, 1.7, -5);
    } else {
      camera.position.set(0, 7, 11);
      camera.lookAt(0, 1, 0);
    }
  }, [mode, camera]);

  // Téléportation vers un point du musée
  useEffect(() => {
    if (!teleportTarget) return;

    const { position, direction } = teleportTarget;

    camera.position.set(...position);

    camera.lookAt(
      position[0] + direction[0],
      position[1] + direction[1],
      position[2] + direction[2]
    );

    keys.current = {};
    clearTeleportTarget();
  }, [teleportTarget, camera, clearTeleportTarget]);

  // Déplacement libre
  useFrame((_, delta) => {
    if (mode !== "first-person" || selectedId) return;

    const k = keys.current;
    const dir = new THREE.Vector3();

    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();

    const right = new THREE.Vector3()
      .crossVectors(dir, camera.up)
      .normalize();

    const move = new THREE.Vector3();

    if (k.KeyW || k.ArrowUp || k.KeyZ) move.add(dir);
    if (k.KeyS || k.ArrowDown) move.sub(dir);
    if (k.KeyD || k.ArrowRight) move.add(right);
    if (k.KeyA || k.ArrowLeft || k.KeyQ) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize();
      camera.position.addScaledVector(move, SPEED * delta);
    }
  });

  if (mode === "first-person") {
    return selectedId ? null : <PointerLockControls />;
  }

  return (
    <OrbitControls
      makeDefault
      target={[0, 1, 0]}
      maxPolarAngle={Math.PI / 2.1}
    />
  );
}
