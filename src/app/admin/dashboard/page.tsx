"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import Link from "next/link";
import {
  LayoutDashboard,
  Palette,
  Building2,
  Box,
  LogOut,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  FileEdit,
  Layers,
  Sparkles,
  Menu,
  X,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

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
        console.error("Erreur lors du chargement des statistiques :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = async () => {
    const { auth } = getFirebase();
    await signOut(auth);
    router.push("/admin/login");
  };

  const publishRate =
    stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0;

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
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex font-sans">
      {/* Overlay Mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-zinc-200/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6">
          {/* Brand Logo */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-zinc-950 rounded-xl flex items-center justify-center text-white font-serif font-bold text-lg shadow-xs">
                O
              </div>
              <div>
                <span className="font-semibold text-sm tracking-tight block leading-none">
                  ONEMA
                </span>
                <span className="text-[11px] text-zinc-400 tracking-widest uppercase">
                  Museum Admin
                </span>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-zinc-400 hover:text-zinc-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider px-3 mb-3">
              Administration
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 group ${
                    item.active
                      ? "bg-zinc-950 text-white font-medium shadow-sm"
                      : "text-zinc-500 hover:bg-zinc-100/80 hover:text-zinc-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        item.active
                          ? "text-white"
                          : "text-zinc-400 group-hover:text-zinc-900"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-zinc-100">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl bg-zinc-50">
            <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-medium">
              AD
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-zinc-900 truncate">
                Curateur Admin
              </p>
              <p className="text-[11px] text-zinc-400 truncate">
                Espace gestion
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-zinc-500 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="lg:hidden bg-white border-b border-zinc-200/80 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-zinc-950 rounded-lg flex items-center justify-center text-white font-serif font-bold text-sm">
              O
            </div>
            <span className="font-semibold text-sm">ONEMA Museum</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-10">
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
                      Importer une nouvelle pièce, rédiger sa fiche et définir
                      son statut de publication.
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
        </main>
      </div>
    </div>
  );
}
