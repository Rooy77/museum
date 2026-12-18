export default function NotFound() {
  return (
    <main className="site min-h-screen bg-wall text-ink flex flex-col items-center justify-center px-6 text-center">
      <p className="font-display font-extrabold tracking-tight text-primaire text-[clamp(6rem,22vw,14rem)] leading-none">
        404
      </p>
      <h1 className="mt-4 font-display font-bold text-2xl md:text-3xl text-ink">
        Page introuvable
      </h1>
      <p className="mt-3 max-w-md font-text text-smoke leading-relaxed">
        La page que vous cherchez n’existe pas ou a été déplacée.
      </p>
      <a
        href="/"
        className="mt-8 inline-flex items-center gap-3 rounded-full bg-safran text-primaire font-display font-medium text-sm px-6 py-3 hover:bg-primaire hover:text-safran transition-colors"
      >
        Retour à l’accueil
      </a>
    </main>
  );
}