"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";

interface MultiImageUploadProps {
  images: string[];
  onChange: (urls: string[]) => void;
  label?: string;
}

export default function MultiImageUpload({
  images,
  onChange,
  label = "Images de la série",
}: MultiImageUploadProps) {
  const [uploading, setUploading] = useState(0);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploading(files.length);
    let next = [...images];

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) {
          next = [...next, data.url];
          onChange(next);
        }
      } catch (error) {
        console.error("Erreur upload:", error);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const remove = (url: string) => onChange(images.filter((u) => u !== url));

  return (
    <div>
      <label className="text-xs font-medium text-[#7b8b84] uppercase tracking-wider block mb-1.5">{label}</label>

      <div className="border-2 border-dashed border-[#e4e0d2] rounded-full p-3 bg-[#f7f4ea]/60 transition hover:border-[#0d3b32]">
        {images.length > 0 && (
          <div className="grid grid-cols-4 gap-2 mb-3">
            {images.map((url, i) => (
              <div key={url} className="relative group">
                <Image
                  src={url}
                  alt={`Image ${i + 1}`}
                  width={160}
                  height={160}
                  className="w-full h-20 object-cover rounded-full"
                />
                <button
                  type="button"
                  onClick={() => remove(url)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#0d3b32]/70 text-white text-xs leading-none opacity-0 group-hover:opacity-100 transition"
                  aria-label="Retirer l'image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <label className="flex items-center justify-center gap-2 h-16 cursor-pointer hover:bg-[#efece0]/50 rounded-full transition">
          <Plus className="h-4 w-4 text-[#12241d]" />
          <span className="text-sm text-[#5f726a]">
            {uploading > 0
              ? `Upload en cours (${uploading} restante${uploading > 1 ? "s" : ""})...`
              : "Ajouter des images (plusieurs possibles)"}
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
