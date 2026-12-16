
import { create } from "zustand";

export type CameraMode = "first-person" | "orbit";

export interface TeleportPoint {
  id: string;
  label: string;
  position: [number, number, number];
  direction: [number, number, number];
}

interface MuseumState {
  mode: CameraMode;
  setMode: (mode: CameraMode) => void;
  toggleMode: () => void;

  selectedObjectId: string | null;
  selectObject: (id: string | null) => void;

  teleportPoints: TeleportPoint[];
  setTeleportPoints: (points: TeleportPoint[]) => void;

  teleportTarget: TeleportPoint | null;
  requestTeleport: (id: string) => void;
  clearTeleportTarget: () => void;
}

export const useMuseumStore = create<MuseumState>((set, get) => ({
  mode: "orbit",
  setMode: (mode) => set({ mode }),
  toggleMode: () =>
    set((s) => ({
      mode: s.mode === "orbit" ? "first-person" : "orbit",
    })),

  selectedObjectId: null,
  selectObject: (id) => set({ selectedObjectId: id }),

  teleportPoints: [],
  setTeleportPoints: (points) => set({ teleportPoints: points }),

  teleportTarget: null,
  requestTeleport: (id) => {
    const point = get().teleportPoints.find((p) => p.id === id);
    if (point) {
      set({
        teleportTarget: point,
        selectedObjectId: null,
        mode: "first-person",
      });
    }
  },
  clearTeleportTarget: () => set({ teleportTarget: null }),
}));
