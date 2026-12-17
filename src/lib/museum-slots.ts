import type { Object3D } from "three";

// Les 10 emplacements du musée, tels que nommés dans le fichier du designer.
// L'identifiant est EXACTEMENT le nom de l'objet dans le GLB : il ne doit pas changer.
export type SlotFormat = "paysage" | "portrait";

export const MUSEUM_SLOTS: { id: string; label: string; format: SlotFormat }[] = [
  { id: "ArtWork_01_1", label: "Emplacement 1", format: "paysage" },
  { id: "ArtWork_01_2", label: "Emplacement 2", format: "portrait" },
  { id: "ArtWork_01_3", label: "Emplacement 3", format: "portrait" },
  { id: "ArtWork_01_4", label: "Emplacement 4", format: "portrait" },
  { id: "ArtWork_01_5", label: "Emplacement 5", format: "paysage" },
  { id: "ArtWork_01_6", label: "Emplacement 6", format: "paysage" },
  { id: "ArtWork_01_7", label: "Emplacement 7", format: "paysage" },
  { id: "ArtWork_01_8", label: "Emplacement 8", format: "paysage" },
  { id: "ArtWork_01_9", label: "Emplacement 9", format: "portrait" },
  { id: "ArtWork_01_10", label: "Emplacement 10", format: "portrait" },
];

export const FORMAT_HINT: Record<SlotFormat, string> = {
  paysage: "paysage 7:5 (par exemple 1400 x 1000 px)",
  portrait: "portrait 2:3 (par exemple 1000 x 1500 px)",
};

const SLOT_IDS = new Set(MUSEUM_SLOTS.map((s) => s.id));

// Remonte les parents d'un objet 3D jusqu'à trouver un emplacement connu
export function slotIdFromObject(obj: Object3D | null): string | null {
  let current: Object3D | null = obj;
  while (current) {
    if (SLOT_IDS.has(current.name)) return current.name;
    current = current.parent;
  }
  return null;
}
