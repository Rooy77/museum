"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getFirebase } from "@/lib/firebase";
import {
  LayoutDashboard,
  Palette,
  Building2,
  Box,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const NAV = [
  { label: "Vue d'ensemble", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Œuvres", href: "/admin/artworks", icon: Palette },
  { label: "Galeries", href: "/admin/galleries", icon: Building2 },
  { label: "Emplacements 3D", href: "/admin/settings", icon: Box },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [status, setStatus] = useState<"loading" | "authed" | "denied">(
    "loading",
  );
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    try {
      const { auth } = getFirebase();
      unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          setUser(currentUser);
          setStatus("authed");
        } else {
          setUser(null);
          setStatus("denied");
          router.replace("/admin/login");
        }
      });
    } catch {
      setStatus("denied");
      router.replace("/admin/login");
    }

    return () => unsubscribe?.();
  }, [router]);

  const handleLogout = async () => {
    try {
      const { auth } = getFirebase();
      await signOut(auth);
    } finally {
      router.push("/admin/login");
    }
  };

  if (status !== "authed") {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-zinc-500 flex items-center justify-center p-6 text-sm">
        {status === "loading"
          ? "Vérification de la connexion..."
          : "Redirection vers la connexion..."}
      </div>
    );
  }

  const displayName = user?.displayName || user?.email || "Curateur Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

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
            <Link href="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 bg-zinc-950 rounded-xl flex items-center justify-center text-white font-serif font-bold text-lg shadow-xs">
                P
              </div>
              <div>
                <span className="font-semibold text-sm tracking-tight block leading-none">
                  Plachiki
                </span>
                <span className="text-[11px] text-zinc-400 tracking-widest uppercase">
                  Museum Admin
                </span>
              </div>
            </Link>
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
            {NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 group ${
                    active
                      ? "bg-zinc-950 text-white font-medium shadow-sm"
                      : "text-zinc-500 hover:bg-zinc-100/80 hover:text-zinc-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        active
                          ? "text-white"
                          : "text-zinc-400 group-hover:text-zinc-900"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {active && (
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
              {initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-zinc-900 truncate">
                {displayName}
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
            <span className="font-semibold text-sm">              Plachiki Museum</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
