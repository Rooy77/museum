"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { getFirebase } from "@/lib/firebase";
import {
  LayoutDashboard,
  Palette,
  Building2,
  Box,
  LogOut,
  Sparkles,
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

  const handleLogout = async () => {
    const { auth } = getFirebase();
    await signOut(auth);
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#e8eef8] p-3 sm:p-5 lg:p-8">
      <div className="mx-auto max-w-[1440px] overflow-hidden rounded-[28px] bg-[#f8fafc] shadow-xl shadow-slate-900/5 ring-1 ring-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 sm:px-8">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/30">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-slate-900">
              ONEMA Museum
            </span>
          </Link>

          <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full bg-slate-50 p-1 sm:order-none sm:w-auto">
            {NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition ${
                    active
                      ? "bg-blue-600 font-medium text-white shadow-sm shadow-blue-600/25"
                      : "text-slate-500 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              title="Déconnexion"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
            >
              <LogOut className="h-4 w-4" />
              <span className="sr-only">Déconnexion</span>
            </button>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 ring-2 ring-white">
              A
            </span>
          </div>
        </header>

        <main className="px-5 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
