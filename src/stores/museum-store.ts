import { create } from "zustand";

export type CameraMode = "first-person" | "orbit";

interface MuseumState {
  mode: CameraMode;
  setMode: (mode: CameraMode) => void;
  toggleMode: () => void;
  selectedObjectId: string | null;
  selectObject: (id: string | null) => void;
}

export const useMuseumStore = create<MuseumState>((set) => ({
  mode: "orbit",
  setMode: (mode) => set({ mode }),
  toggleMode: () =>
    set((s) => ({ mode: s.mode === "orbit" ? "first-person" : "orbit" })),
  selectedObjectId: null,
  selectObject: (id) => set({ selectedObjectId: id }),
}));
