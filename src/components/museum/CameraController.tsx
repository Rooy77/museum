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
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const down = (e: KeyboardEvent) => (keys.current[e.code] = true);
    const up = (e: KeyboardEvent) => (keys.current[e.code] = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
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

  // Déplacement ZQSD / WASD / flèches (e.code = position physique de la touche)
  // Pas de déplacement quand la modale d'une œuvre est ouverte
  useFrame((_, delta) => {
    if (mode !== "first-person" || selectedId) return;

    const k = keys.current;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();

    const move = new THREE.Vector3();
    if (k.KeyW || k.ArrowUp) move.add(dir);
    if (k.KeyS || k.ArrowDown) move.sub(dir);
    if (k.KeyD || k.ArrowRight) move.add(right);
    if (k.KeyA || k.ArrowLeft) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize();
      camera.position.addScaledVector(move, SPEED * delta);
      camera.position.y = 1.7;
    }
  });

  if (mode === "first-person") {
    // Contrôle retiré tant que la modale est ouverte, pour ne pas reverrouiller la souris
    return selectedId ? null : <PointerLockControls />;
  }

  return <OrbitControls makeDefault target={[0, 1, 0]} maxPolarAngle={Math.PI / 2.1} />;
}
