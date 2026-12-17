"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import {
  Palette,
  CheckCircle2,
  FileEdit,
  Building2,
  Plus,
  ArrowUpRight,
  Box,
  Layers,
} from "lucide-react";

interface Stats {
  total: number;
  published: number;
  drafts: number;
  galleries: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    published: 0,
    drafts: 0,
    galleries: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { db } = getFirebase();

        const artworksSnap = await getDocs(collection(db, "artworks"));
        const galleriesSnap = await getDocs(collection(db, "galleries"));

        let published = 0;
        let drafts = 0;

        artworksSnap.forEach((doc) => {
          const data = doc.data();
          if (data.status === "published") {
            published++;
          } else {
            drafts++;
          }
        });

        setStats({
          total: artworksSnap.size,
          published,
          drafts,
          galleries: galleriesSnap.size,
        });
      } catch (error) {
        console.error("Erreur chargement des statistiques :", error);
      }
    };

    fetchStats();
  }, []);

  const publishRate =
    stats.total > 0
      ? Math.round((stats.published / stats.total) * 100)
      : 0;

  const statCards = [
    {
      label: "Total des œuvres",
      value: stats.total,
      subtitle: "Collection enregistrée",
      icon: Layers,
      accent: "bg-zinc-100 text-zinc-900",
    },
    {
      label: "Œuvres publiées",
      value: stats.published,
      subtitle: `${publishRate}% du catalogue en ligne`,
      icon: CheckCircle2,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Brouillons",
      value: stats.drafts,
      subtitle: "En attente de validation",
      icon: FileEdit,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Galeries actives",
      value: stats.galleries,
      subtitle: "Espaces d'exposition",
      icon: Building2,
      accent: "bg-zinc-100 text-zinc-900",
    },
  ];

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-zinc-200/80 text-xs text-zinc-500 mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Administration</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-950">
            Vue d&apos;ensemble
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Voici l&apos;état du musée aujourd&apos;hui
          </p>
        </div>

        <Link
          href="/admin/artworks"
          className="inline-flex items-center gap-2 bg-zinc-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-800 transition shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ajouter une œuvre
        </Link>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white p-6 border border-zinc-200/70 shadow-2xs"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  {card.label}
                </p>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>

              <p className="text-3xl font-semibold tracking-tight text-zinc-950">
                {card.value}
              </p>

              <p className="mt-2 text-xs text-zinc-400">{card.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Actions et progression */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 border border-zinc-200/70 shadow-2xs lg:col-span-2">
          <h2 className="mb-5 text-sm font-semibold text-zinc-950">
            Actions rapides
          </h2>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/artworks"
              className="inline-flex items-center gap-2 bg-zinc-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-800 transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Ajouter une œuvre
            </Link>

            <Link
              href="/admin/galleries"
              className="inline-flex items-center gap-2 bg-white px-4 py-2.5 text-sm font-medium text-zinc-600 border border-zinc-200 rounded-xl transition hover:bg-zinc-50"
            >
              <Plus className="w-4 h-4" />
              Ajouter une galerie
            </Link>
          </div>

          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-zinc-400">Œuvres publiées</span>
              <span className="font-medium text-zinc-700">{publishRate}%</span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-zinc-950 transition-all"
                style={{ width: `${publishRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Accès rapide */}
        <div className="rounded-2xl bg-white p-6 border border-zinc-200/70 shadow-2xs">
          <h2 className="mb-4 text-sm font-semibold text-zinc-950">
            Accès rapide
          </h2>

          <div className="flex flex-col gap-2">
            <Link
              href="/admin/artworks"
              className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
            >
              Gérer les œuvres
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/galleries"
              className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
            >
              Gérer les galeries
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/settings"
              className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
            >
              Emplacements 3D
              <Box className="h-4 w-4" />
            </Link>

            <Link
              href="/museum"
              className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
            >
              Voir le musée
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
