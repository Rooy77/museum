import Link from "next/link";
import { ArrowRight, ArrowUpRight, Box, Palette, Sparkles } from "lucide-react";

const FEATURES = [
  {
    icon: Box,
    title: "Exploration en 3D",
    text: "Parcourez les salles du musée et approchez-vous de chaque œuvre.",
  },
  {
    icon: Palette,
    title: "Œuvres sélectionnées",
    text: "Découvrez les pièces exposées et leurs histoires.",
  },
  {
    icon: Sparkles,
    title: "Visite immersive",
    text: "Une expérience fluide, sur ordinateur comme sur mobile.",
  },
];

export default function HomeMuseum() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col">
      {/* Header */}
      <header className="w-full border-b border-zinc-200/70">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-zinc-950 rounded-xl flex items-center justify-center text-white font-serif font-bold text-lg">
              O
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight block leading-none">
                ONEMA
              </span>
              <span className="text-[11px] text-zinc-400 tracking-widest uppercase">
                Museum
              </span>
            </div>
          </Link>
          <Link
            href="/admin/login"
            className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            Administration
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #18181b 1px, transparent 1px), linear-gradient(to bottom, #18181b 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
          <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 md:pt-28 md:pb-32">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] uppercase tracking-widest text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Musée virtuel ouvert
            </span>

            <h1 className="mt-8 font-serif text-5xl md:text-7xl leading-[1.02] tracking-tight text-zinc-950 max-w-3xl">
              Entrez dans le musée,
              <span className="block text-zinc-400 italic">sans quitter votre écran.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base md:text-lg text-zinc-500 leading-relaxed">
              L&apos;ONEMA Museum vous ouvre ses salles en trois dimensions.
              Flânez, observez les œuvres de près et laissez-vous guider.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/museum"
                className="group inline-flex items-center gap-2.5 bg-zinc-950 text-white text-sm font-medium px-6 py-3.5 rounded-xl hover:bg-zinc-800 transition shadow-sm"
              >
                Visiter maintenant le musée
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <span className="text-xs text-zinc-400">
                Sans installation · Accès libre
              </span>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-zinc-200/70 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-16 grid gap-10 md:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title}>
                  <div className="w-10 h-10 rounded-xl bg-zinc-950 text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-semibold tracking-tight text-zinc-950">
                    {feature.title}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-500 leading-relaxed">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dark banner */}
        <section className="bg-zinc-950 text-white">
          <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                Collection permanente
              </p>
              <h2 className="mt-2 font-serif text-3xl md:text-4xl tracking-tight">
                La visite commence ici.
              </h2>
            </div>
            <Link
              href="/museum"
              className="group inline-flex items-center gap-2 bg-white text-zinc-950 text-sm font-medium px-6 py-3.5 rounded-xl hover:bg-zinc-200 transition self-start md:self-auto"
            >
              Ouvrir la galerie
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/70">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-400">
          <span>© 2026 ONEMA Museum</span>
          <span>Musée virtuel · Visite en 3D</span>
        </div>
      </footer>
    </div>
  );
}
