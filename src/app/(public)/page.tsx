"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-4xl font-semibold text-gray-900 mb-3">
        Musée virtuel ONEMA
      </h1>
      <p className="text-gray-500 mb-8 max-w-md">
        Explorez le musée en 3D et découvrez les œuvres exposées.
      </p>
      <div className="flex gap-3">
        <Link
          href="/museum"
          className="bg-black text-white text-sm px-5 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          Entrer dans le musée
        </Link>
        <Link
          href="/admin/login"
          className="border border-gray-200 text-gray-700 text-sm px-5 py-3 rounded-xl hover:bg-gray-50 transition"
        >
          Administration
        </Link>
      </div>
    </main>
  );
}