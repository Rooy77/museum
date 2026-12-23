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
  Newspaper,
  Layers,
  Images,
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
      accent: "bg-[#efece0] text-[#12241d]",
    },
    {
      label: "Œuvres publiées",
      value: stats.published,
      subtitle: `${publishRate}% du catalogue en ligne`,
      icon: CheckCircle2,
      accent: "bg-[#dff3ea] text-[#1f8577]",
    },
    {
      label: "Brouillons",
      value: stats.drafts,
      subtitle: "En attente de validation",
      icon: FileEdit,
      accent: "bg-[#f6d01c]/25 text-[#12241d]",
    },
    {
      label: "Galeries actives",
      value: stats.galleries,
      subtitle: "Espaces d'exposition",
      icon: Building2,
      accent: "bg-[#efece0] text-[#12241d]",
    },
  ];

  return (
    <AdminShell>
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#fffdf6] text-xs text-[#5f726a] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#f6a8c6]" />
            <span>Administration</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#12241d]">
           Hello 👋 Plachiki
          </h1>
          <p className="mt-1 text-sm text-[#5f726a]">
            Voici l&apos;état du musée aujourd&apos;hui
          </p>
        </div>

        <Link
          href="/admin/artworks"
          className="inline-flex items-center gap-2 bg-[#0d3b32] text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-[#12241d] transition shadow-xs self-start sm:self-auto"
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
              className="rounded-2xl bg-[#fffdf6] p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-[18px] font-light text-[#7b8b84]">
                  {card.label}
                </p>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>

              <p className="text-4xl font-bold tracking-tight text-[#12241d]">
                {card.value}
              </p>

              <p className="mt-2 text-xs font-light text-[#7b8b84]">{card.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Actions et progression */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-[#fffdf6] p-6 lg:col-span-2">
          <h2 className="mb-5 text-[18px] font-thin text-[#12241d]">
            Actions rapides
          </h2>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/artworks"
              className="inline-flex items-center gap-2 bg-[#0d3b32] text-white text-sm font-light px-4 py-2.5 rounded-full hover:bg-[#12241d] transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Ajouter une Oeuvre
            </Link>

            <Link
              href="/admin/galleries"
              className="inline-flex items-center gap-2 bg-[#fffdf6] border border-[#e4e0d2] px-4 py-2.5 text-sm font-light text-[#3f534b] rounded-full transition hover:bg-[#f7f4ea]"
            >
              <Plus className="w-4 h-4" />
              Ajouter une galerie
            </Link>

            <Link
              href="/admin/news"
              className="inline-flex items-center gap-2 bg-[#fffdf6] border border-[#e4e0d2] px-4 py-2.5 text-sm font-light text-[#3f534b] rounded-full transition hover:bg-[#f7f4ea]"
            >
              <Plus className="w-4 h-4" />
              Ajouter une actualité
            </Link>

            <Link
              href="/admin/portfolio-works"
              className="inline-flex items-center gap-2 bg-[#fffdf6] border border-[#e4e0d2] px-4 py-2.5 text-sm font-light text-[#3f534b] rounded-full transition hover:bg-[#f7f4ea]"
            >
              <Plus className="w-4 h-4" />
              Ajouter un travail
            </Link>
          </div>

          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-[#7b8b84]">Œuvres publiées</span>
              <span className="font-medium text-[#12241d]">{publishRate}%</span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#efece0]">
              <div
                className="h-full rounded-full bg-[#0d3b32] transition-all"
                style={{ width: `${publishRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Accès rapide */}
        <div className="rounded-2xl bg-[#fffdf6] p-6">
          <h2 className="mb-4 text-sm font-semibold text-[#12241d]">
            Accès rapide
          </h2>

          <div className="flex flex-col gap-2">
            <Link
              href="/admin/artworks"
              className="flex items-center justify-between rounded-full bg-[#f7f4ea] px-4 py-3 text-sm text-[#3f534b] transition hover:bg-[#efece0] hover:text-[#12241d]"
            >
              Gérer les œuvres
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/galleries"
              className="flex items-center justify-between rounded-full bg-[#f7f4ea] px-4 py-3 text-sm text-[#3f534b] transition hover:bg-[#efece0] hover:text-[#12241d]"
            >
              Gérer les galeries
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/news"
              className="flex items-center justify-between rounded-full bg-[#f7f4ea] px-4 py-3 text-sm text-[#3f534b] transition hover:bg-[#efece0] hover:text-[#12241d]"
            >
              Gérer les actualités
              <Newspaper className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/portfolio-works"
              className="flex items-center justify-between rounded-full bg-[#f7f4ea] px-4 py-3 text-sm text-[#3f534b] transition hover:bg-[#efece0] hover:text-[#12241d]"
            >
              Illustration, BD et peinture
              <Images className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/settings"
              className="flex items-center justify-between rounded-full bg-[#f7f4ea] px-4 py-3 text-sm text-[#3f534b] transition hover:bg-[#efece0] hover:text-[#12241d]"
            >
              Emplacements 3D
              <Box className="h-4 w-4" />
            </Link>

            <Link
              href="/museum"
              className="flex items-center justify-between rounded-full bg-[#f7f4ea] px-4 py-3 text-sm text-[#3f534b] transition hover:bg-[#efece0] hover:text-[#12241d]"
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
