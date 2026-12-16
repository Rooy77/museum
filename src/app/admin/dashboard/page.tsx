"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";

interface Stats {
  total: number;
  published: number;
  drafts: number;
  galleries: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ total: 0, published: 0, drafts: 0, galleries: 0 });
  const router = useRouter();

  useEffect(() => {
    const fetchStats = async () => {
      const { db } = getFirebase();
      const artworksSnap = await getDocs(collection(db, "artworks"));
      const galleriesSnap = await getDocs(collection(db, "galleries"));

      let published = 0;
      let drafts = 0;

      artworksSnap.forEach((doc) => {
        const data = doc.data();
        if (data.status === "published") published++;
        else drafts++;
      });

      setStats({
        total: artworksSnap.size,
        published,
        drafts,
        galleries: galleriesSnap.size,
      });
    };

    fetchStats();
  }, []);

  const handleLogout = async () => {
    const { auth } = getFirebase();
    await signOut(auth);
    router.push("/admin/login");
  };

  const statCards = [
    { label: "Total œuvres", value: stats.total },
    { label: "Publiées", value: stats.published },
    { label: "Brouillons", value: stats.drafts },
    { label: "Galeries", value: stats.galleries },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-56 bg-white border-r border-gray-100 flex flex-col py-6 px-4 fixed h-full">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 bg-black rounded-lg" />
          <span className="font-semibold text-sm text-gray-900">ONEMA Museum</span>
        </div>

        <p className="text-xs text-gray-400 uppercase tracking-widest mb-2 px-2">Menu</p>

        <nav className="flex flex-col gap-1">
          {[
            { label: "Vue d'ensemble", href: "/admin/dashboard", active: true },
            { label: "Œuvres", href: "/admin/artworks", active: false },
            { label: "Galeries", href: "/admin/galleries", active: false },
            { label: "Emplacements 3D", href: "/admin/settings", active: false },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition ${
                item.active
                  ? "bg-black text-white font-medium"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto">
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-gray-50 hover:text-gray-900 transition"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="ml-56 flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Bonjour, Admin 👋</h1>
            <p className="text-sm text-gray-400 mt-0.5">Voici l&apos;état du musée aujourd&apos;hui</p>
          </div>
          <div className="w-9 h-9 bg-black rounded-full" />
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {statCards.map((card) => (
            <div key={card.label} className="bg-white rounded-2xl border border-gray-100 p-5">
              <p className="text-sm text-gray-400 mb-1">{card.label}</p>
              <p className="text-3xl font-semibold text-gray-900">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Actions rapides</h2>
          <div className="flex gap-3">
            <a
              href="/admin/artworks"
              className="bg-black text-white text-sm px-4 py-2.5 rounded-xl hover:bg-gray-800 transition"
            >
              + Ajouter une œuvre
            </a>
            <a
              href="/admin/galleries"
              className="border border-gray-200 text-gray-700 text-sm px-4 py-2.5 rounded-xl hover:bg-gray-50 transition"
            >
              + Ajouter une galerie
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
