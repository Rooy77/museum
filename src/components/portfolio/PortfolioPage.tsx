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
import { Figtree } from "next/font/google";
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

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "800"],
  variable: "--font-figtree",
  display: "swap",
});

type Lang = "fr" | "en";
const LangContext = createContext<Lang>("fr");
const useLang = () => useContext(LangContext);

// Texte dans la langue choisie
function T({ t }: { t: L }) {
  return <>{t[useLang()]}</>;
}

// Titre de section : le premier mot en grand et en orange, les autres plus fins
function Title({ t }: { t: L }) {
  const words = t[useLang()].split(" ");
  return (
    <h2>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className={`${styles.mot} ${i ? styles.petit : styles.gros}`}>{word}</span>{" "}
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

function Blocks({ blocks, onOpen }: { blocks: Block[]; onOpen: (fig: Fig) => void }) {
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
            return <video key={i} controls playsInline preload="metadata" src={b.src} />;
        }
      })}
    </>
  );
}

// Le ruban qui défile sous l'en-tête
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

  // Défilement fluide, uniquement sur cette page
  useEffect(() => {
    const html = document.documentElement;
    const before = { behavior: html.style.scrollBehavior, padding: html.style.scrollPaddingTop };
    html.style.scrollBehavior = "smooth";
    html.style.scrollPaddingTop = "70px";
    return () => {
      html.style.scrollBehavior = before.behavior;
      html.style.scrollPaddingTop = before.padding;
    };
  }, []);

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
    document.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Visionneuse
  useEffect(() => {
    const d = dialogRef.current;
    if (light && d && !d.open) d.showModal();
  }, [light]);

  const vu = (id: string) => (seen.has(id) ? styles.vu : undefined);

  return (
    <LangContext.Provider value={lang}>
      <div className={`${styles.root} ${figtree.variable}`}>
        <nav>
          <button className={styles.burger} onClick={() => setMenuOpen((o) => !o)}>
            Menu
          </button>
          <div
            className={`${styles.menu} ${menuOpen ? styles.ouvert : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            {MENU.map((m) => (
              <a
                key={m.id}
                href={`#${m.id}`}
                className={active === m.id ? styles.ici : undefined}
              >
                <T t={m.label} />
              </a>
            ))}
            <Link href="/museum">
              <T t={{ fr: "Visite 3D", en: "3D tour" }} />
            </Link>
          </div>
          <button onClick={toggleLang}>{lang === "fr" ? "English" : "Français"}</button>
        </nav>

        <header id="accueil" data-section className={vu("accueil")}>
          <div>
            <h1>
              Plachiki <b>Benali</b>
            </h1>
            <p>
              <T t={HERO.subtitle} />
            </p>
            <a className={styles.btn} href="#apropos">
              <T t={HERO.cta} />
            </a>
          </div>
          <Image
            className={styles.hero}
            src={HERO.img.src}
            alt={HERO.img.alt}
            width={HERO.img.w}
            height={HERO.img.h}
            sizes="(min-width: 1100px) 1056px, 100vw"
            priority
          />
        </header>

        <Ribbon />

        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} data-section className={vu(s.id)}>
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

        <footer id="contact" data-section className={vu("contact")}>
          <Title t={{ fr: "Contact", en: "Contact" }} />
          <p>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <br />
            <a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneLabel}</a>
            <br />
            {CONTACT.social}
          </p>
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
