
"use client";

import { useState } from "react";

import { useMuseumStore } from "@/stores/museum-store";

export default function TeleportMenu() {
  const [open, setOpen] = useState(false);

  const points = useMuseumStore(
    (state) => state.teleportPoints
  );

  const requestTeleport = useMuseumStore(
    (state) => state.requestTeleport
  );

  const teleport = (id: string) => {
    // Libérer le pointeur avant le déplacement
    document.exitPointerLock?.();

    // Demander la téléportation
    requestTeleport(id);

    // Fermer le menu
    setOpen(false);
  };

  return (
    <div className="absolute left-5 top-5 z-30">

      {/* BOUTON PRINCIPAL */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-3 rounded-full border border-white/20 bg-black/55 px-5 py-3 text-xs text-white shadow-lg backdrop-blur-xl transition hover:bg-black/75"
      >
        <span className="text-base">⌖</span>

        <span className="uppercase tracking-[0.2em]">
          Explorer les salles
        </span>

        <span className="text-white/60">
          {open ? "−" : "+"}
        </span>
      </button>

      {/* MENU DES DESTINATIONS */}
      {open && (
        <div className="mt-3 w-64 overflow-hidden rounded-2xl border border-white/15 bg-[#171715]/95 p-3 text-white shadow-2xl backdrop-blur-xl">

          <p className="px-3 pb-3 pt-2 text-[9px] uppercase tracking-[0.25em] text-white/45">
            Destinations du musée
          </p>

          {points.length === 0 ? (
            <p className="px-3 py-4 text-xs leading-5 text-white/50">
              Les destinations seront disponibles lorsque le modèle 3D sera chargé.
            </p>
          ) : (
            <div className="space-y-1">

              {points.map((point, index) => (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => teleport(point.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-white/10"
                >
                  <span className="text-[10px] text-white/35">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="text-xs uppercase tracking-wider">
                    {point.label}
                  </span>

                  <span className="ml-auto text-white/40">
                    ↗
                  </span>
                </button>
              ))}

            </div>
          )}
        </div>
      )}
    </div>
  );
}
