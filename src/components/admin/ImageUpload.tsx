"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";

interface ImageUploadProps {
  onUpload: (url: string) => void;
  currentImage?: string;
  label?: string;
}

export default function ImageUpload({ onUpload, currentImage, label = "Image" }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>(currentImage || "");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (data.url) {
        onUpload(data.url);
      }
    } catch (error) {
      console.error("Erreur upload:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider block mb-1.5">{label}</label>

      <div className="border-2 border-dashed border-zinc-200 rounded-xl overflow-hidden bg-zinc-50/50 transition hover:border-zinc-400">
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
            <label className="absolute inset-0 flex items-center justify-center bg-zinc-900/40 opacity-0 hover:opacity-100 transition cursor-pointer">
              <span className="text-white text-xs font-medium">
                {uploading ? "Upload en cours..." : "Changer l'image"}
              </span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center h-32 cursor-pointer hover:bg-zinc-100/50 transition">
            <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-white">
              <ImagePlus className="h-4 w-4" />
            </span>
            <span className="text-sm text-zinc-500">
              {uploading ? "Upload en cours..." : "Cliquer pour ajouter une image"}
            </span>
            <span className="text-xs text-zinc-400 mt-1">PNG, JPG jusqu&apos;à 10MB</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}
