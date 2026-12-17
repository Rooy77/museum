
"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
} from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import Link from "next/link";

import {
  Palette,
  CheckCircle2,
  FileEdit,
  Building2,
  Plus,
  ArrowUpRight,
  LayoutDashboard,
  Box,
  Layers,
} from "lucide-react";

// Vérifie que ce chemin correspond bien à ton projet.
import AdminShell from "@/components/admin/AdminShell";

interface Stats {
  total: number;
  published: number;
  drafts: number;
  galleries: number;
}

export default function DashboardPage() {
  const router = useRouter();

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

        const artworksSnap = await getDocs(
          collection(db, "artworks")
        );

        const galleriesSnap = await getDocs(
          collection(db, "galleries")
        );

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
        console.error(
          "Erreur chargement des statistiques :",
          error
        );
      }
    };

    fetchStats();
  }, []);

  const handleLogout = async () => {
    try {
      const { auth } = getFirebase();
      await signOut(auth);
      router.push("/admin/login");
    } catch (error) {
      console.error("Erreur de déconnexion :", error);
    }
  };

  const publishRate =
    stats.total > 0
      ? Math.round((stats.published / stats.total) * 100)
      : 0;

  const navItems = [
    {
      label: "Vue d'ensemble",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: true,
    },
    {
      label: "Œuvres",
      href: "/admin/artworks",
      icon: Palette,
      active: false,
    },
    {
      label: "Galeries",
      href: "/admin/galleries",
      icon: Building2,
      active: false,
    },
    {
      label: "Emplacements 3D",
      href: "/admin/settings",
      icon: Box,
      active: false,
    },
  ];

  const statCards = [
    {
      label: "Total des œuvres",
      value: stats.total,
      subtitle: "Collection enregistrée",
      icon: Layers,
      accent: "bg-zinc-100 text-zinc-900",
      highlight: false,
    },
    {
      label: "Œuvres publiées",
      value: stats.published,
      subtitle: `${publishRate}% du catalogue en ligne`,
      icon: CheckCircle2,
      accent: "bg-emerald-50 text-emerald-600",
      badge: "En ligne",
      highlight: false,
    },
    {
      label: "Brouillons",
      value: stats.drafts,
      subtitle: "En attente de validation",
      icon: FileEdit,
      accent: "bg-amber-50 text-amber-600",
      highlight: false,
    },
    {
      label: "Galeries actives",
      value: stats.galleries,
      subtitle: "Espaces d'exposition",
      icon: Building2,
      accent: "bg-indigo-50 text-indigo-600",
      highlight: false,
    },
  ];

  return (
    <AdminShell>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-600 sm:text-3xl">
            Bonjour, Admin 👋
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Voici l&apos;état du musée aujourd&apos;hui
          </p>
        </div>

        <Link
          href="/admin/artworks"
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Ajouter une œuvre
        </Link>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className={`rounded-2xl p-5 ring-1 transition ${
                card.highlight
                  ? "bg-blue-600 text-white ring-blue-600 shadow-lg shadow-blue-600/20"
                  : "bg-white ring-slate-200/70"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <p
                  className={`text-sm ${
                    card.highlight
                      ? "text-blue-100"
                      : "text-slate-400"
                  }`}
                >
                  {card.label}
                </p>

                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    card.highlight
                      ? "bg-white/15 text-white"
                      : "bg-blue-50 text-blue-600"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>

              <p className="text-3xl font-bold">
                {card.value}
              </p>

              <p
                className={`mt-1 text-xs ${
                  card.highlight
                    ? "text-blue-100"
                    : "text-slate-400"
                }`}
              >
                {card.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Actions et progression */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/70 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Actions rapides
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/artworks"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Ajouter une œuvre
            </Link>

            <Link
              href="/admin/galleries"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              Ajouter une galerie
            </Link>
          </div>

          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Œuvres publiées
              </span>

              <span className="font-medium text-slate-700">
                {publishRate}%
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${publishRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Accès rapide */}
        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/70">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Accès rapide
          </h2>

          <div className="flex flex-col gap-2">
            <Link
              href="/admin/artworks"
              className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              Gérer les œuvres
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/galleries"
              className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              Gérer les galeries
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/museum"
              className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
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
