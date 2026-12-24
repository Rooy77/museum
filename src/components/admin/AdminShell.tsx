"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  onAuthStateChanged,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebase } from "@/lib/firebase";
import {
  LayoutDashboard,
  Palette,
  Building2,
  Newspaper,
  Box,
  FileDown,
  Images,
  LogOut,
  Menu,
  X,
  Settings,
  ChevronLeft,
  Check,
} from "lucide-react";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "")
  .trim()
  .replace(/^['"]|['"]$/g, "")
  .trim()
  .toLowerCase();

const NAV = [
  { label: "Vue d'ensemble", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Œuvres", href: "/admin/artworks", icon: Palette },
  { label: "Galeries", href: "/admin/galleries", icon: Building2 },
  { label: "Actualités", href: "/admin/news", icon: Newspaper },
  { label: "Illustration, BD, peinture", href: "/admin/portfolio-works", icon: Images },
  { label: "Portfolio PDF", href: "/admin/portfolio", icon: FileDown },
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
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileView, setProfileView] = useState<"menu" | "settings">("menu");
  const [nameInput, setNameInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    try {
      const { auth } = getFirebase();
      unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        const mail = (currentUser?.email ?? "").trim().toLowerCase();
        const estAdmin = !ADMIN_EMAIL || mail === ADMIN_EMAIL;
        if (currentUser && estAdmin) {
          setUser(currentUser);
          setStatus("authed");
        } else {
          setUser(null);
          setStatus("denied");
          if (currentUser) void signOut(auth);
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

  const openProfile = () => {
    setNameInput(user?.displayName || "");
    setProfileView("menu");
    setProfileMessage(null);
    setProfileError(null);
    setProfileOpen(true);
  };

  const closeProfile = () => {
    if (saving) return;
    setProfileOpen(false);
  };

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileMessage(null);
    setProfileError(null);

    const newName = nameInput.trim();
    if (!newName) {
      setProfileError("Le nom ne peut pas être vide.");
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await updateProfile(user, { displayName: newName });
      setUser({ ...user, displayName: newName } as User);
      setProfileMessage("Profil mis à jour.");
    } catch (error) {
      console.error("Erreur mise à jour du profil :", error);
      setProfileError("Impossible de mettre à jour le profil.");
    } finally {
      setSaving(false);
    }
  };

  if (status !== "authed") {
    return (
      <div className="min-h-screen bg-white text-[#666666] flex items-center justify-center p-6 text-sm">
        {status === "loading"
          ? "Vérification de la connexion..."
          : "Redirection vers la connexion..."}
      </div>
    );
  }

  const displayName = user?.displayName || user?.email || "Curateur Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-white text-[#000000] flex font-sans">
      {/* Overlay Mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#e5e5e5]/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6">
          {/* Brand Logo */}
          <div className="flex items-center justify-between mb-10">
            <Link href="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#000000] rounded-full flex items-center justify-center text-white font-serif font-bold text-lg">
                P
              </div>
              <div>
                <span className="font-semibold text-sm tracking-tight block leading-none">
                  Plachiki
                </span>
                <span className="text-[11px] text-[#8a8a8a] tracking-widest uppercase">
                  Museum Admin
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-[#8a8a8a] hover:text-[#000000]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-[#8a8a8a] uppercase tracking-wider px-3 mb-3">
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
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-full text-sm transition-all duration-200 group ${
                    active
                      ? "bg-[#000000] text-white font-medium"
                      : "text-[#666666] hover:bg-[#e5e5e5]/80 hover:text-[#000000]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        active
                          ? "text-white"
                          : "text-[#8a8a8a] group-hover:text-[#000000]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#000000]" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={openProfile}
            aria-label="Ouvrir le profil"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-full bg-[#f5f5f5] hover:bg-[#e5e5e5] transition-colors text-left"
          >
            <div className="w-8 h-8 shrink-0 rounded-full bg-[#000000] text-white flex items-center justify-center text-xs font-medium">
              {initials}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-medium text-[#000000] truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-[#8a8a8a] truncate">
                Espace gestion
              </p>
            </div>
            <Settings className="w-4 h-4 text-[#8a8a8a]" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="lg:hidden bg-white border-b border-[#e5e5e5]/80 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#000000] rounded-full flex items-center justify-center text-white font-serif font-bold text-sm">
              P
            </div>
            <span className="font-semibold text-sm">              Plachiki Museum</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-full text-[#333333] hover:bg-[#e5e5e5]"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-10">
          {children}
        </main>
      </div>

      {/* Modal Profil */}
      {profileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={closeProfile}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Profil"
            className="w-full max-w-sm rounded-2xl bg-white border border-[#e5e5e5] p-6"
            onClick={(event) => event.stopPropagation()}
          >
            {profileView === "menu" ? (
              <>
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-full bg-[#000000] text-white flex items-center justify-center text-sm font-light">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-light text-[#000000] truncate">
                        {displayName}
                      </p>
                      <p className="text-xs text-[#8a8a8a] truncate">
                        {user?.email || "Espace gestion"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeProfile}
                    aria-label="Fermer"
                    className="p-1.5 rounded-full text-[#8a8a8a] hover:text-[#000000] hover:bg-[#e5e5e5]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(user?.displayName || "");
                      setProfileMessage(null);
                      setProfileError(null);
                      setProfileView("settings");
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-full text-sm font-light text-[#000000] bg-[#f5f5f5] hover:bg-[#e5e5e5] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#666666]" />
                    <span>Paramétrer le profil</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-full text-sm font-light text-black bg-[#f5f5f5] hover:bg-[#e5e5e5] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Se déconnecter</span>
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSaveProfile}>
                <div className="flex items-center gap-2 mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMessage(null);
                      setProfileError(null);
                      setProfileView("menu");
                    }}
                    aria-label="Retour"
                    className="p-1.5 rounded-full text-[#666666] hover:text-[#000000] hover:bg-[#e5e5e5]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <h2 className="text-sm font-light text-[#000000]">
                    Paramètres du profil
                  </h2>
                  <button
                    type="button"
                    onClick={closeProfile}
                    aria-label="Fermer"
                    className="ml-auto p-1.5 rounded-full text-[#8a8a8a] hover:text-[#000000] hover:bg-[#e5e5e5]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-xs font-medium text-[#666666] mb-1.5"
                    >
                      E-mail
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="w-full rounded-full border border-[#e5e5e5] bg-[#f5f5f5] px-3.5 py-2.5 text-sm text-[#666666]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-medium text-[#666666] mb-1.5"
                    >
                      Nom affiché
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={nameInput}
                      onChange={(event) => setNameInput(event.target.value)}
                      placeholder="Votre nom"
                      className="w-full rounded-full border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#000000] outline-none focus:border-[#000000]"
                    />
                  </div>
                </div>

                {profileError && (
                  <p className="mt-3 text-xs text-black">{profileError}</p>
                )}
                {profileMessage && (
                  <p className="mt-3 text-xs text-[#333333] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    {profileMessage}
                  </p>
                )}

                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={closeProfile}
                    disabled={saving}
                    className="flex-1 rounded-full border border-[#e5e5e5] px-4 py-2.5 text-sm font-light text-[#333333] hover:bg-[#f0f0f0] transition-colors disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-full bg-[#000000] px-4 py-2.5 text-sm font-light text-white hover:bg-[#333333] transition-colors disabled:opacity-50"
                  >
                    {saving ? "Enregistrement..." : "Enregistrer"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
