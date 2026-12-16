"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import AdminShell from "@/components/admin/AdminShell";
import {
  Plus,
  ArrowUpRight,
  CheckCircle2,
  FileEdit,
  Layers,
  Sparkles,
  Palette,
  Building2,
  Box,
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { db } = getFirebase();
        const [artworksSnap, galleriesSnap] = await Promise.all([
          getDocs(collection(db, "artworks")),
          getDocs(collection(db, "galleries")),
        ]);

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
      } catch (error) {
        console.error("Erreur chargement des statistiques :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const publishRate =
    stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0;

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
      badge: "En ligne",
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
      accent: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <AdminShell>
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-zinc-200/80 text-xs text-zinc-500 mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Musée virtuel opérationnel</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-950">
            Vue d&apos;ensemble
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Pilotez vos collections, vos galeries et l&apos;exposition 3D.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/artworks"
            className="inline-flex items-center gap-2 bg-zinc-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-800 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle œuvre</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-zinc-200/70 p-6 shadow-2xs hover:border-zinc-300 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                {card.badge && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    {card.badge}
                  </span>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">
                  {card.label}
                </p>
                {loading ? (
                  <div className="h-9 w-16 bg-zinc-100 animate-pulse rounded-lg my-1" />
                ) : (
                  <p className="text-3xl font-semibold tracking-tight text-zinc-950">
                    {card.value}
                  </p>
                )}
                <p className="text-xs text-zinc-400 mt-2">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Split Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions (2/3 width) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200/70 p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">
                Actions rapides
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Accès direct aux outils de curation du musée
              </p>
            </div>
            <Sparkles className="w-4 h-4 text-zinc-400" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/admin/artworks"
              className="group p-5 rounded-xl border border-zinc-200/80 hover:border-zinc-950 bg-zinc-50/50 hover:bg-white transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-10 h-10 rounded-xl bg-zinc-950 text-white flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-950 mb-1">
                  Ajouter une œuvre
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Importer une nouvelle pièce, rédiger sa fiche et définir son
                  statut de publication.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/galleries"
              className="group p-5 rounded-xl border border-zinc-200/80 hover:border-zinc-950 bg-zinc-50/50 hover:bg-white transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 text-zinc-900 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-950 mb-1">
                  Créer une galerie
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Organiser une nouvelle salle thématique ou exposition
                  temporaire.
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Publication Status Card (1/3 width) */}
        <div className="bg-zinc-950 text-white rounded-2xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs uppercase tracking-widest text-zinc-400">
                État du catalogue
              </span>
              <Box className="w-4 h-4 text-zinc-400" />
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight">
                  {loading ? "—" : `${publishRate}%`}
                </span>
                <span className="text-xs text-zinc-400">publié</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {stats.published} sur {stats.total} œuvres visibles par les
                visiteurs.
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-white rounded-full transition-all duration-700 ease-out"
                style={{ width: `${publishRate}%` }}
              />
            </div>
          </div>

          <Link
            href="/admin/settings"
            className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center justify-between transition"
          >
            <span>Configurer les emplacements 3D</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
