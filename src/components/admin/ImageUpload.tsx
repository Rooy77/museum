"use client";

import { useState } from "react";
import Image from "next/image";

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
      <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>

      <div className="border-2 border-dashed border-gray-200 rounded-xl overflow-hidden">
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
            <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition cursor-pointer">
              <span className="text-white text-xs font-medium">
                {uploading ? "Upload en cours..." : "Changer l'image"}
              </span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center h-32 cursor-pointer hover:bg-gray-50 transition">
            <div className="text-2xl mb-2">🖼️</div>
            <span className="text-sm text-gray-400">
              {uploading ? "Upload en cours..." : "Cliquer pour ajouter une image"}
            </span>
            <span className="text-xs text-gray-300 mt-1">PNG, JPG jusqu&apos;à 10MB</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}
