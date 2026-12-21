"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Plus } from "lucide-react";

type Folder = "artworks" | "news";

interface FolderUploadProps {
  folder?: Folder;
  label?: string;
  // Single image mode
  currentImage?: string;
  onUpload?: (url: string) => void;
  // Multiple images mode
  multiple?: boolean;
  images?: string[];
  onChange?: (urls: string[]) => void;
}

export default function FolderUpload({
  folder = "artworks",
  label = "Image",
  currentImage,
  onUpload,
  multiple = false,
  images = [],
  onChange,
}: FolderUploadProps) {
  const [uploading, setUploading] = useState<number | boolean>(false);
  const [preview, setPreview] = useState<string>(currentImage || "");

  const uploadFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    return data?.url ? (data.url as string) : null;
  };

  // Single
  const handleSingle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    try {
      const url = await uploadFile(file);
      if (url) {
        setPreview(url);
        onUpload?.(url);
      }
    } catch (error) {
      console.error("Erreur upload:", error);
    } finally {
      setUploading(false);
    }
  };

  // Multiple
  const handleMultiple = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploading(files.length);
    let next = [...images];
    for (const file of files) {
      try {
        const url = await uploadFile(file);
        if (url) {
          next = [...next, url];
          onChange?.(next);
        }
      } catch (error) {
        console.error("Erreur upload:", error);
      } finally {
        setUploading((n) => (typeof n === "number" ? n - 1 : 0));
      }
    }
    setUploading(false);
  };

  const remove = (url: string) => onChange?.(images.filter((u) => u !== url));

  if (multiple) {
    return (
      <div>
        {label && (
          <label className="text-xs font-medium text-[#7b8b84] uppercase tracking-wider block mb-1.5">
            {label}
          </label>
        )}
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
              {typeof uploading === "number" && uploading > 0
                ? `Upload en cours (${uploading} restante${uploading > 1 ? "s" : ""})...`
                : "Ajouter des images (plusieurs possibles)"}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleMultiple}
              className="hidden"
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div>
      {label && (
        <label className="text-xs font-medium text-[#7b8b84] uppercase tracking-wider block mb-1.5">
          {label}
        </label>
      )}
      <div className="border-2 border-dashed border-[#e4e0d2] rounded-full overflow-hidden bg-[#f7f4ea]/60 transition hover:border-[#0d3b32]">
        {preview ? (
          <div className="relative">
            <Image
              src={preview}
              alt="Preview"
              width={400}
              height={200}
              unoptimized
              className="w-full h-40 object-cover"
            />
            <label className="absolute inset-0 flex items-center justify-center bg-[#0d3b32]/40 opacity-0 hover:opacity-100 transition cursor-pointer">
              <span className="text-white text-xs font-medium">
                {uploading ? "Upload en cours..." : "Changer l'image"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleSingle}
                className="hidden"
              />
            </label>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center h-32 cursor-pointer hover:bg-[#efece0]/50 transition">
            <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d3b32] text-white">
              <ImagePlus className="h-4 w-4" />
            </span>
            <span className="text-sm text-[#5f726a]">
              {uploading ? "Upload en cours..." : "Cliquer pour ajouter une image"}
            </span>
            <span className="text-xs text-[#7b8b84] mt-1">PNG, JPG jusqu&apos;à 10MB</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleSingle}
              className="hidden"
            />
          </label>
        )}
      </div>
    </div>
  );
}