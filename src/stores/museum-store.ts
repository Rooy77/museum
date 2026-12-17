
import { create } from "zustand";

export type CameraMode = "first-person" | "orbit";

export type Vector3Tuple = [number, number, number];

export interface TeleportPoint {
  id: string;
  label: string;
  position: Vector3Tuple;
  direction: Vector3Tuple;
}

interface MuseumState {
  // Mode de caméra
  mode: CameraMode;
  setMode: (mode: CameraMode) => void;
  toggleMode: () => void;

  // Sélection des œuvres
  selectedObjectId: string | null;
  selectObject: (id: string | null) => void;

  // Destinations de téléportation
  teleportPoints: TeleportPoint[];
  setTeleportPoints: (points: TeleportPoint[]) => void;

  // Destination demandée
  teleportTarget: TeleportPoint | null;
  requestTeleport: (id: string) => void;
  clearTeleportTarget: () => void;
}

export const useMuseumStore = create<MuseumState>((set, get) => ({
  // Mode caméra
  mode: "orbit",

  setMode: (mode) => set({ mode }),

  toggleMode: () =>
    set((state) => ({
      mode: state.mode === "orbit" ? "first-person" : "orbit",
    })),

  // Sélection des œuvres
  selectedObjectId: null,

  selectObject: (id) =>
    set({
      selectedObjectId: id,
    }),

  // Destinations détectées dans le modèle 3D
  teleportPoints: [],

  setTeleportPoints: (points) =>
    set({
      teleportPoints: points,
    }),

  // Téléportation
  teleportTarget: null,

  requestTeleport: (id) => {
    const point = get().teleportPoints.find(
      (item) => item.id === id
    );

    if (!point) {
      console.warn("Destination de téléportation introuvable :", id);
      return;
    }

    set({
      teleportTarget: point,
      selectedObjectId: null,
      mode: "first-person",
    });
  },

  clearTeleportTarget: () =>
    set({
      teleportTarget: null,
    }),
}));
