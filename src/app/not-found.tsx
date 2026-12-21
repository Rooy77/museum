import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/portfolio/portfolio.module.css";

export const metadata: Metadata = {
  title: "Page introuvable",
  description: "La page que vous cherchez n’existe pas ou a été déplacée.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="site relative min-h-screen bg-wall text-ink flex flex-col items-center justify-center px-6 text-center overflow-hidden">
      <div className={styles.heroDeco} aria-hidden="true">
        <svg className={styles.doodleEtoile} viewBox="0 0 24 24">
          <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" />
        </svg>
        <span className={styles.doodleGuillemet}>“</span>
        <svg className={styles.doodleLivre} viewBox="0 0 170 100">
          <path className={styles.livrePageG} d="M85 26C66 12 40 10 12 16v70c28-6 54-4 73 10z" />
          <path
            className={styles.livrePageD}
            d="M85 26c19-14 45-16 73-10v70c-28-6-54-4-73 10z"
          />
          <path
            className={styles.livreTrait}
            d="M85 26v70M28 34c13-3 27-3 42 1M28 48c13-3 27-3 42 1M28 62c13-3 27-3 42 1M100 35c15-4 29-4 42-1M100 49c15-4 29-4 42-1M100 63c15-4 29-4 42-1"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <p className="font-display font-extrabold tracking-tight text-primaire text-[clamp(6rem,22vw,14rem)] leading-none">
        404
      </p>
      <h1 className="mt-4 font-display font-bold text-2xl md:text-3xl text-ink">
        Page introuvable
      </h1>
      <p className="mt-3 max-w-md font-text text-smoke leading-relaxed">
        La page que vous cherchez n’existe pas ou a été déplacée.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-3 rounded-full bg-safran text-primaire font-display font-medium text-sm px-6 py-3 hover:bg-primaire hover:text-safran transition-colors"
      >
        Retour à l’accueil
      </Link>
    </main>
  );
}