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
import { Outfit, Poppins } from "next/font/google";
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

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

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

// Titre de section : le premier mot en grand et en rouge, les autres plus fins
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

function Figure({ fig, onOpen }: { fig: Fig; onOpen: (fig: Fig) => void }) {
  const lang = useLang();
  return (
    <figure>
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
      <figcaption>{fig.caption[lang]}</figcaption>
    </figure>
  );
}

function Blocks({
  blocks,
  onOpen,
}: {
  blocks: Block[];
  onOpen: (fig: Fig) => void;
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
                  <Figure key={`${f.src}-${j}`} fig={f} onOpen={onOpen} />
                ))}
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
  // Au départ, seul le hero est visible et la page ne défile pas
  const [unlocked, setUnlocked] = useState(false);
  const [surHero, setSurHero] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Langue mémorisée d'une visite à l'autre
  useEffect(() => {
    try {
      if (localStorage.getItem("l") === "en") setLang("en");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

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

  // En-tête clair sur le hero rouge, crème une fois plus bas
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

  // Visionneuse
  useEffect(() => {
    const d = dialogRef.current;
    if (light && d && !d.open) d.showModal();
  }, [light]);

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

  return (
    <LangContext.Provider value={lang}>
      <div
        className={`${styles.root} ${poppins.variable} ${outfit.variable} ${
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
              <span className={styles.logoTexte}>
                Plachiki<em>Benali</em>
              </span>
            </a>

            <div
              className={`${styles.menu} ${menuOpen ? styles.ouvert : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {MENU.map((m, i) => (
                <Fragment key={m.id}>
                  {i > 0 && (
                    <span className={styles.sep} aria-hidden="true">
                      /
                    </span>
                  )}
                  <a
                    href={`#${m.id}`}
                    onClick={goTo(m.id)}
                    className={active === m.id ? styles.ici : undefined}
                  >
                    <T t={m.label} />
                  </a>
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
                className={styles.burger}
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label="Menu"
              >
                {menuOpen ? "Fermer" : "Menu"}
              </button>
              <button type="button" className={styles.lang} onClick={toggleLang}>
                {lang === "fr" ? "English" : "Français"}
              </button>
            </div>
          </div>
        </nav>

        <header id="accueil" data-section className={styles.hero}>
          <div className={styles.heroDeco} aria-hidden="true">
            <div className={styles.bulle1} />
            <div className={styles.bulle2} />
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
                <span className={`${styles.heroLigne} ${styles.heroJaune}`}>
                  Benali
                </span>
              </h1>
              <p className={styles.heroSousTitre}>
                <T t={HERO.subtitle} />
              </p>
              <p className={styles.heroNote}>Prix Kelly Ntep 2024</p>
              <div className={styles.heroActions}>
                <a href="#apropos" className={styles.btnJaune} onClick={goTo("apropos")}>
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
            {s.bio ? (
              <div className={styles.bio}>
                <Figure fig={s.bio.portrait} onOpen={setLight} />
                <div>
                  <Blocks blocks={s.bio.blocks} onOpen={setLight} />
                </div>
              </div>
            ) : (
              <Blocks blocks={s.blocks} onOpen={setLight} />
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
              <span>© {new Date().getFullYear()} Plachiki Benali</span>
              <Link href="/admin/login">Administration</Link>
            </div>
          </div>
        </footer>

        <dialog
          ref={dialogRef}
          onClick={() => dialogRef.current?.close()}
          onClose={() => setLight(null)}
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
      </div>
    </LangContext.Provider>
  );
}
