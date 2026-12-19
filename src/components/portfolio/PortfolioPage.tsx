"use client";

import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { NEWS_TAGS, type NewsItem } from "@/lib/news";
import styles from "./portfolio.module.css";
import {
  CONTACT,
  HERO,
  MENU,
  SECTIONS,
  type Block,
  type Fig,
  type L,
} from "@/data/portfolio";

type Lang = "fr" | "en";
const LangContext = createContext<Lang>("fr");
const useLang = () => useContext(LangContext);

// Texte dans la langue choisie
function T({ t }: { t: L }) {
  return <>{t[useLang()]}</>;
}

function Fleche() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg
      className={styles.chevron}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  );
}

function IconeLangue() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
    </svg>
  );
}

function IconeFermer() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function IconeCourriel() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}

function IconeTelephone() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

const COL_GAUCHE = ["accueil", "apropos", "oeuvres"];
const COL_DROITE = ["actualite", "contact"];

// Titre de section : le premier mot en grand et en couleur, les autres plus fins
function Title({ t }: { t: L }) {
  const words = t[useLang()].split(" ");
  return (
    <h2 className={styles.titre}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className={`${styles.mot} ${i ? styles.petit : styles.gros}`}>
            {word}
          </span>{" "}
        </Fragment>
      ))}
    </h2>
  );
}

const WALL_SIZES = "(min-width: 1100px) 340px, (min-width: 700px) 33vw, 100vw";

function Figure({
  fig,
  onOpen,
  num,
  legende = true,
}: {
  fig: Fig;
  onOpen: (fig: Fig) => void;
  num?: number;
  legende?: boolean;
}) {
  const lang = useLang();
  return (
    <figure className={styles.oeuvre}>
      <Image
        src={fig.src}
        alt={fig.alt}
        width={fig.w}
        height={fig.h}
        sizes={WALL_SIZES}
        tabIndex={0}
        onClick={() => onOpen(fig)}
        onKeyDown={(e) => e.key === "Enter" && onOpen(fig)}
      />
      {legende && (
        <figcaption className={styles.legende}>
          {num != null && (
            <span className={styles.legendeNum}>
              {String(num).padStart(2, "0")}
            </span>
          )}
          <span className={styles.legendeTexte}>{fig.caption[lang]}</span>
        </figcaption>
      )}
    </figure>
  );
}

type Modale =
  | { kind: "case"; figs: Fig[]; desc: L }
  | { kind: "actu"; title: L; desc?: L; figs: Fig[]; video?: string };

// Bande dessinée : toutes les couvertures sur une seule rangée horizontale
type BdItem = { title: L; figs: Fig[]; desc?: L };

function groupesBd(blocks: Block[]): BdItem[] {
  const items: BdItem[] = [];
  for (const b of blocks) {
    if (b.t === "h3") items.push({ title: b.text, figs: [] });
    else if (!items.length) continue;
    else if (b.t === "wall") items[items.length - 1].figs.push(...b.figs);
    else if (b.t === "case") {
      const it = items[items.length - 1];
      it.figs.push(...b.figs);
      it.desc = b.desc;
    }
  }
  return items;
}

function BandeDessinee({
  blocks,
  onOpen,
  onOpenCase,
}: {
  blocks: Block[];
  onOpen: (fig: Fig) => void;
  onOpenCase: (m: Modale) => void;
}) {
  const lang = useLang();
  const items = groupesBd(blocks);
  return (
    <div className={styles.bdRangee}>
      {items.map((it, i) => {
        const fig = it.figs[0];
        if (!fig) return null;
        const ouvrir = it.desc
          ? () => onOpenCase({ kind: "case", figs: it.figs, desc: it.desc! })
          : () => onOpen(fig);
        return (
          <figure className={`${styles.oeuvre} ${styles.caseFig}`} key={i}>
            <Image
              src={fig.src}
              alt={fig.alt}
              width={fig.w}
              height={fig.h}
              sizes="(min-width: 1100px) 340px, (min-width: 700px) 33vw, 100vw"
              tabIndex={0}
              onClick={ouvrir}
              onKeyDown={(e) => e.key === "Enter" && ouvrir()}
            />
            <figcaption className={styles.legende}>
              <span className={styles.legendeTexte}>{it.title[lang]}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function Blocks({
  blocks,
  onOpen,
  onOpenCase,
}: {
  blocks: Block[];
  onOpen: (fig: Fig) => void;
  onOpenCase: (m: Modale) => void;
}) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h3":
            return (
              <h3 key={i}>
                <T t={b.text} />
              </h3>
            );
          case "p":
            return (
              <p key={i}>
                <T t={b.text} />
              </p>
            );
          case "wall":
            return (
              <div className={styles.mur} key={i}>
                {b.figs.map((f, j) => (
                  <Figure
                    key={`${f.src}-${j}`}
                    fig={f}
                    onOpen={onOpen}
                    num={j + 1}
                  />
                ))}
              </div>
            );
          case "case":
            return (
              <div className={styles.mur} key={i}>
                <figure className={`${styles.oeuvre} ${styles.caseFig}`}>
                  <Image
                    src={b.figs[0].src}
                    alt={b.figs[0].alt}
                    width={b.figs[0].w}
                    height={b.figs[0].h}
                    sizes="(min-width: 1100px) 340px, 100vw"
                    tabIndex={0}
                    onClick={() =>
                      onOpenCase({ kind: "case", figs: b.figs, desc: b.desc })
                    }
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      onOpenCase({ kind: "case", figs: b.figs, desc: b.desc })
                    }
                  />
                </figure>
              </div>
            );
          case "video":
            return (
              <video key={i} controls playsInline preload="metadata" src={b.src} />
            );
        }
      })}
    </>
  );
}

// Actualité : les blocs sont regroupés en événements, façon « temps forts »
type Evenement = {
  title: L;
  desc?: L;
  figs: Fig[];
  video?: string;
  tagKey?: string;
};

// Mot-clé et couleur propre à chaque actualité
const ACTU_TAGS = NEWS_TAGS;

function groupesActualite(blocks: Block[]): Evenement[] {
  const evs: Evenement[] = [];
  for (const b of blocks) {
    if (b.t === "h3") evs.push({ title: b.text, figs: [] });
    else if (!evs.length) continue;
    else if (b.t === "p") evs[evs.length - 1].desc = b.text;
    else if (b.t === "wall") evs[evs.length - 1].figs.push(...b.figs);
    else if (b.t === "video") evs[evs.length - 1].video = b.src;
  }
  return evs;
}

// Convertit les actualités Firestore en événements d'affichage
function newsEnEvenements(items: NewsItem[]): Evenement[] {
  return items.map((n) => {
    const titreFr = n.title || "";
    const titreEn = n.titleEn || titreFr;
    const srcs = [n.image, ...(n.images || [])].filter(Boolean) as string[];
    const figs: Fig[] = Array.from(new Set(srcs)).map((src) => ({
      src,
      w: 1200,
      h: 800,
      alt: titreFr,
      caption: { fr: titreFr, en: titreEn },
    }));
    const descFr = n.description || "";
    const descEn = n.descriptionEn || descFr;
    return {
      title: { fr: titreFr, en: titreEn },
      desc: descFr || descEn ? { fr: descFr, en: descEn } : undefined,
      figs,
      video: n.video || undefined,
      tagKey: n.tag,
    };
  });
}

function Actualites({
  evs,
  onOpen,
}: {
  evs: Evenement[];
  onOpen: (m: Modale) => void;
}) {
  const lang = useLang();
  return (
    <div className={styles.actuGrille}>
      {evs.map((ev, i) => {
        const img = ev.figs[0];
        const tag = ev.tagKey
          ? ACTU_TAGS.find((t) => t.key === ev.tagKey) ??
            ACTU_TAGS[i % ACTU_TAGS.length]
          : ACTU_TAGS[i % ACTU_TAGS.length];
        return (
          <button
            type="button"
            key={i}
            className={`${styles.actuTuile} ${
              i === 0 ? styles.actuGrande : ""
            }`}
            onClick={() => onOpen({ kind: "actu", ...ev })}
          >
            {img && (
              <Image
                className={styles.actuImg}
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            )}
            <span className={styles.actuDegrade} aria-hidden="true" />
            <span className={styles.actuFleche} aria-hidden="true">
              ↗
            </span>
            <span className={styles.actuContenu}>
              <span className={styles.actuPilules}>
                <span className={styles.actuPiluleClair}>
                  {lang === "fr" ? "Actualité" : "News"}
                </span>
                <span className={`${styles.actuPiluleNum} ${styles[tag.cls]}`}>
                  <T t={tag.label} />
                </span>
              </span>
              <span className={styles.actuTitre}>{ev.title[lang]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Boutons de partage affichés dans la modale d'une actualité
function Partage({ titre }: { titre: string }) {
  const [copie, setCopie] = useState(false);
  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#actualite`
      : "";
  const texte = `${titre} — Plachiki Benali`;
  const reseaux = [
    {
      nom: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${texte} ${url}`)}`,
    },
    {
      nom: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      nom: "X",
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(texte)}`,
    },
    {
      nom: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ];
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(`${texte} ${url}`);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {}
  };
  return (
    <div className={styles.partage}>
      <span className={styles.partageTitre}>Partager</span>
      <div className={styles.partageLiens}>
        {reseaux.map((r) => (
          <a
            key={r.nom}
            className={styles.partageBtn}
            href={r.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {r.nom}
          </a>
        ))}
        <button type="button" className={styles.partageBtn} onClick={copier}>
          {copie ? "Lien copié" : "Copier le lien"}
        </button>
      </div>
    </div>
  );
}

// Le ruban qui défile sous le hero
const RIBBON: { strong: boolean; t: L }[] = [
  { strong: true, t: { fr: "Illustration", en: "Illustration" } },
  { strong: false, t: { fr: "albums jeunesse", en: "children’s books" } },
  { strong: true, t: { fr: "Bande dessinée", en: "Comics" } },
  { strong: false, t: { fr: "peinture et fresque", en: "painting and murals" } },
];

function Ribbon() {
  const items = [...RIBBON, ...RIBBON, ...RIBBON];
  const strip = items.map((it, i) =>
    it.strong ? (
      <b key={i}>
        <T t={it.t} />
      </b>
    ) : (
      <i key={i}>
        <T t={it.t} />
      </i>
    )
  );
  // Deux bandes identiques pour que la boucle soit continue
  return (
    <div className={styles.ruban} aria-hidden="true">
      <div>{strip}</div>
      <div>{strip}</div>
    </div>
  );
}

export default function PortfolioPage() {
  const [lang, setLang] = useState<Lang>("fr");
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("accueil");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [light, setLight] = useState<Fig | null>(null);
  const [news, setNews] = useState<NewsItem[] | null>(null);
  const [modale, setModale] = useState<Modale | null>(null);
  const [modaleFermeture, setModaleFermeture] = useState(false);
  const [lightFermeture, setLightFermeture] = useState(false);
  // Au départ, seul le hero est visible et la page ne défile pas
  const [unlocked, setUnlocked] = useState(false);
  const [surHero, setSurHero] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Actualités publiées depuis l'admin (repli sur les données statiques)
  useEffect(() => {
    let active = true;
    const charger = async () => {
      try {
        if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return;
        const { db } = getFirebase();
        const snap = await getDocs(collection(db, "news"));
        const data = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as NewsItem[];
        const publies = data
          .filter((n) => (n.status || "published") === "published")
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        if (active && publies.length > 0) setNews(publies);
      } catch (err) {
        console.error("Erreur chargement des actualités :", err);
      }
    };
    void charger();
    return () => {
      active = false;
    };
  }, []);

  // Langue mémorisée d'une visite à l'autre
  useEffect(() => {
    try {
      if (localStorage.getItem("l") === "en") setLang("en");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Le menu plein écran bloque le défilement de la page
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      document.documentElement.lang = "fr";
    };
  }, []);

  const toggleLang = () => {
    const next: Lang = lang === "fr" ? "en" : "fr";
    setLang(next);
    try {
      localStorage.setItem("l", next);
    } catch {}
  };

  // Un lien direct vers une section ouvre le défilement
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash && hash !== "accueil" && document.getElementById(hash)) {
      setUnlocked(true);
      setActive(hash);
      setTimeout(
        () => document.getElementById(hash)?.scrollIntoView({ block: "start" }),
        60
      );
    }
  }, []);

  // En-tête clair sur le hero coloré, sable une fois plus bas
  useEffect(() => {
    const onScroll = () => {
      setSurHero(!unlocked || window.scrollY < window.innerHeight - 96);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [unlocked]);

  // La section au milieu de l'écran s'anime et s'allume dans le menu
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = (e.target as HTMLElement).id;
          setSeen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
          setActive(id);
        }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    document
      .querySelectorAll<HTMLElement>("[data-section]")
      .forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // La modale bloque le défilement et se ferme avec Échap
  useEffect(() => {
    if (!modale) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModaleFermeture(true);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [modale]);

  // Fermeture animée : on retire la modale après la fin de l’animation
  useEffect(() => {
    if (!modale || !modaleFermeture) return;
    const t = window.setTimeout(() => {
      setModale(null);
      setModaleFermeture(false);
    }, 230);
    return () => window.clearTimeout(t);
  }, [modale, modaleFermeture]);

  // Visionneuse : ouverture et fermeture animées
  useEffect(() => {
    const d = dialogRef.current;
    if (light && d && !d.open) d.showModal();
    if (light) setLightFermeture(false);
  }, [light]);

  const fermerLight = () => {
    if (!light || lightFermeture) return;
    setLightFermeture(true);
    window.setTimeout(() => dialogRef.current?.close(), 230);
  };

  // Clic dans le menu : on débloque le défilement puis on rejoint la section
  const goTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);

    if (id === "accueil") {
      setUnlocked(false);
      setActive("accueil");
      history.replaceState(null, "", "#accueil");
      window.scrollTo({ top: 0 });
      return;
    }

    setUnlocked(true);
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  const vu = (id: string) => (seen.has(id) ? styles.vu : undefined);

  // Une entrée du menu est active si elle-même ou une de ses sous-entrées l'est
  const estActif = (id: string, children?: { id: string }[]) =>
    active === id || !!children?.some((c) => c.id === active);

  return (
    <LangContext.Provider value={lang}>
      <div
        className={`${styles.root} ${
          unlocked ? "" : styles.verrou
        }`}
      >
        <nav
          className={`${styles.nav} ${surHero ? styles.surHero : styles.surFond}`}
          aria-label="Menu principal"
        >
          <div className={`${styles.container} ${styles.navInner}`}>
            <a
              href="#accueil"
              className={styles.logo}
              onClick={goTo("accueil")}
              aria-label="Plachiki Benali, accueil"
            >
              <span className={styles.logoPastille}>P</span>
            </a>

            <div className={styles.menu}>
              {MENU.map((m, i) => (
                <Fragment key={m.id}>
                  {i > 0 && (
                    <span className={styles.sep} aria-hidden="true">
                      /
                    </span>
                  )}
                  {m.children ? (
                    <div
                      className={`${styles.groupe} ${
                        estActif(m.id, m.children) ? styles.groupeActif : ""
                      }`}
                    >
                      <a
                        href={`#${m.children[0].id}`}
                        onClick={goTo(m.children[0].id)}
                        className={
                          estActif(m.id, m.children) ? styles.ici : undefined
                        }
                      >
                        <T t={m.label} />
                        <Chevron />
                      </a>
                      <div className={styles.sousMenu}>
                        {m.children.map((c) => (
                          <a
                            key={c.id}
                            href={`#${c.id}`}
                            onClick={goTo(c.id)}
                            className={active === c.id ? styles.ici : undefined}
                          >
                            <T t={c.label} />
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <a
                      href={`#${m.id}`}
                      onClick={goTo(m.id)}
                      className={active === m.id ? styles.ici : undefined}
                    >
                      <T t={m.label} />
                    </a>
                  )}
                </Fragment>
              ))}
              <span className={styles.sep} aria-hidden="true">
                /
              </span>
              <Link href="/museum">
                <T t={{ fr: "Visite 3D", en: "3D tour" }} />
              </Link>
            </div>

            <div className={styles.navActions}>
              <button
                type="button"
                className={`${styles.burger} ${
                  menuOpen ? styles.burgerOuvert : ""
                }`}
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              >
                <span className={styles.barre} aria-hidden="true" />
                <span className={styles.barre} aria-hidden="true" />
                <span className={styles.barre} aria-hidden="true" />
              </button>
              <button type="button" className={styles.lang} onClick={toggleLang}>
                {lang === "fr" ? "English" : "Français"}
              </button>
            </div>
          </div>
        </nav>

        {/* Menu plein écran sur mobile et tablette */}
        <div
          className={`${styles.overlay} ${
            menuOpen ? styles.overlayOuvert : ""
          }`}
          aria-hidden={!menuOpen}
          inert={menuOpen ? undefined : true}
        >
          <div className={`${styles.container} ${styles.overlayInner}`}>
            <div className={styles.overlayTop}>
              <a
                href="#accueil"
                className={styles.logo}
                onClick={goTo("accueil")}
                aria-label="Plachiki Benali, accueil"
              >
                <span className={styles.logoPastille}>P</span>
              </a>
              <div className={styles.overlayActions}>
                <button
                  type="button"
                  className={styles.overlayPilule}
                  onClick={toggleLang}
                >
                  <IconeLangue />
                  {lang === "fr" ? "FR" : "EN"}
                </button>
                <button
                  type="button"
                  className={styles.overlayPilule}
                  onClick={() => setMenuOpen(false)}
                >
                  Menu
                  <IconeFermer />
                </button>
              </div>
            </div>

            <nav className={styles.overlayNav} aria-label="Menu mobile">
              <div className={styles.overlayCol}>
                {MENU.filter((m) => COL_GAUCHE.includes(m.id)).map((m) => (
                  <Fragment key={m.id}>
                    {m.children ? (
                      <>
                        <a
                          href={`#${m.children[0].id}`}
                          onClick={goTo(m.children[0].id)}
                          className={`${styles.overlayLien} ${
                            estActif(m.id, m.children) ? styles.overlayIci : ""
                          }`}
                        >
                          <T t={m.label} />
                        </a>
                        <div className={styles.overlaySous}>
                          {m.children.map((c) => (
                            <a
                              key={c.id}
                              href={`#${c.id}`}
                              onClick={goTo(c.id)}
                              className={
                                active === c.id ? styles.overlayIci : undefined
                              }
                            >
                              <T t={c.label} />
                            </a>
                          ))}
                        </div>
                      </>
                    ) : (
                      <a
                        href={`#${m.id}`}
                        onClick={goTo(m.id)}
                        className={`${styles.overlayLien} ${
                          active === m.id ? styles.overlayIci : ""
                        }`}
                      >
                        <T t={m.label} />
                      </a>
                    )}
                  </Fragment>
                ))}
              </div>

              <div className={styles.overlayCol}>
                {MENU.filter((m) => COL_DROITE.includes(m.id)).map((m) => (
                  <a
                    key={m.id}
                    href={`#${m.id}`}
                    onClick={goTo(m.id)}
                    className={`${styles.overlayLien} ${
                      active === m.id ? styles.overlayIci : ""
                    }`}
                  >
                    <T t={m.label} />
                  </a>
                ))}
                <Link href="/museum" className={styles.overlayLien}>
                  <T t={{ fr: "Visite 3D", en: "3D tour" }} />
                </Link>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className={styles.overlayContact}
                >
                  <IconeCourriel />
                  <span>{CONTACT.email}</span>
                </a>
                <a
                  href={`tel:${CONTACT.phone}`}
                  className={styles.overlayContact}
                >
                  <IconeTelephone />
                  <span>{CONTACT.phoneLabel}</span>
                </a>
              </div>
            </nav>

            <div className={styles.overlayBas}>
              <span>{CONTACT.social}</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
          </div>
        </div>

        <header id="accueil" data-section className={styles.hero}>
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

          <div className={`${styles.container} ${styles.heroGrille}`}>
            <div className={styles.heroTexte}>
              <p className={styles.eyebrow}>
                Artiste visuel · Goma, RD Congo
              </p>
              <h1 className={styles.heroTitre}>
                <span className={styles.heroLigne}>Plachiki</span>
                <span className={`${styles.heroLigne} ${styles.heroAccent}`}>
                  Benali
                </span>
              </h1>
              <p className={styles.heroSousTitre}>
                <T t={HERO.subtitle} />
              </p>
              <p className={styles.heroNote}>Prix Kelly Ntep 2024</p>
              <div className={styles.heroActions}>
                <a href="#apropos" className={styles.btnPlein} onClick={goTo("apropos")}>
                  <span>
                    <T t={HERO.cta} />
                  </span>
                  <span className={styles.dot} aria-hidden="true">
                    <Fleche />
                  </span>
                </a>
                <Link href="/museum" className={styles.btnContour}>
                  <span>
                    <T t={{ fr: "Visite 3D", en: "3D tour" }} />
                  </span>
                  <span className={styles.dot} aria-hidden="true">
                    <Fleche />
                  </span>
                </Link>
              </div>
            </div>

            <div className={styles.heroImages}>
              <div className={styles.heroImgGrande}>
                <Image
                  src={HERO.img.src}
                  alt={HERO.img.alt}
                  width={HERO.img.w}
                  height={HERO.img.h}
                  sizes="(min-width: 1024px) 480px, 1px"
                  priority
                />
              </div>
              <div className={styles.heroImgPetite}>
                <Image
                  src="/portfolio/03-plachiki-benali.jpg"
                  alt="Plachiki Benali"
                  width={967}
                  height={953}
                  sizes="(min-width: 1024px) 176px, 1px"
                  priority
                />
              </div>
              <span className={styles.heroBadge}>Prix Kelly Ntep 2024</span>
            </div>
          </div>
        </header>

        <Ribbon />

        {SECTIONS.map((s) => (
          <section
            key={s.id}
            id={s.id}
            data-section
            className={`${styles.section} ${vu(s.id) ?? ""}`}
          >
            <Title t={s.title} />
            {s.id === "actualite" ? (
              <Actualites
                evs={news ? newsEnEvenements(news) : groupesActualite(s.blocks)}
                onOpen={setModale}
              />
            ) : s.id === "bd" ? (
              <BandeDessinee
                blocks={s.blocks}
                onOpen={setLight}
                onOpenCase={setModale}
              />
            ) : s.bio ? (
              <div className={styles.bio}>
                <Figure fig={s.bio.portrait} onOpen={setLight} legende={false} />
                <div>
                  <Blocks
                    blocks={s.bio.blocks}
                    onOpen={setLight}
                    onOpenCase={setModale}
                  />
                </div>
              </div>
            ) : (
              <Blocks
                blocks={s.blocks}
                onOpen={setLight}
                onOpenCase={setModale}
              />
            )}
          </section>
        ))}

        <footer
          id="contact"
          data-section
          className={`${styles.pied} ${vu("contact") ?? ""}`}
        >
          <div className={styles.container}>
            <Title t={{ fr: "Contact", en: "Contact" }} />
            <p className={styles.contactTexte}>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <br />
              <a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneLabel}</a>
              <br />
              {CONTACT.social}
            </p>
            <div className={styles.piedBas}>
              <span>© {new Date().getFullYear()}</span>
              <Link href="/admin/login">Administration</Link>
            </div>
          </div>
        </footer>

        <dialog
          ref={dialogRef}
          className={lightFermeture ? styles.dialogFermeture : ""}
          onClick={fermerLight}
          onCancel={(e) => {
            e.preventDefault();
            fermerLight();
          }}
          onClose={() => {
            setLight(null);
            setLightFermeture(false);
          }}
        >
          {light && (
            <Image
              className={styles.lightImg}
              src={light.src}
              alt={light.alt}
              width={light.w}
              height={light.h}
              sizes="95vw"
            />
          )}
        </dialog>

        {modale && (
          <div
            className={`${styles.modalFond} ${
              modaleFermeture ? styles.modalFermeture : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-label={
              modale.kind === "actu" ? modale.title[lang] : "Fiche de l’œuvre"
            }
            onClick={() => setModaleFermeture(true)}
          >
            <div
              className={styles.modalCarte}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className={styles.modalFermer}
                onClick={() => setModaleFermeture(true)}
                aria-label="Fermer"
              >
                <IconeFermer />
              </button>
              {modale.kind === "actu" && (
                <h3 className={styles.modalTitre}>
                  <T t={modale.title} />
                </h3>
              )}
              {modale.kind === "actu" && modale.desc && (
                <p className={styles.modalTexte}>
                  <T t={modale.desc} />
                </p>
              )}
              <div
                className={
                  modale.kind === "case"
                    ? styles.modalImages2
                    : styles.modalImages
                }
              >
                {modale.figs.map((f, i) => (
                  <Image
                    key={`${f.src}-${i}`}
                    src={f.src}
                    alt={f.alt}
                    width={f.w}
                    height={f.h}
                    sizes="(min-width: 900px) 45vw, 90vw"
                  />
                ))}
              </div>
              {modale.kind === "actu" && modale.video && (
                <video
                  className={styles.modalVideo}
                  controls
                  playsInline
                  preload="metadata"
                  src={modale.video}
                />
              )}
              {modale.kind === "actu" && (
                <Partage titre={modale.title[lang]} />
              )}
              {modale.kind === "case" && (
                <p className={styles.modalTexte}>
                  <T t={modale.desc} />
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </LangContext.Provider>
  );
}
