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
import {
  BookMarked,
  BookOpen,
  GraduationCap,
  Megaphone,
  Paintbrush,
  Palette,
  PenTool,
  ScanFace,
  Sparkles,
  UserRound,
} from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { NEWS_TAGS, hashId, type NewsItem } from "@/lib/news";
import {
  PORTFOLIO_WORK_SECTIONS,
  isPortfolioWorkSection,
  staticPortfolioWorks,
  workBlocks,
  type PortfolioWork,
} from "@/lib/portfolio-works";
import styles from "./portfolio.module.css";
import {
  CONTACT,
  HERO,
  MENU,
  SECTIONS,
  SOCIALS,
  type Block,
  type Fig,
  type L,
  type SocialKey,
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

function IconeTelecharger() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" />
    </svg>
  );
}

// Bouton de téléchargement du portfolio PDF (affiché si un PDF est publié)
function BoutonPdf() {
  const lang = useLang();
  return (
    <div className={styles.pdfActions}>
      <a className={styles.btnPdf} href="/api/portfolio-pdf">
        <IconeTelecharger />
        <span>
          {lang === "fr"
            ? "Télécharger le portfolio (PDF)"
            : "Download the portfolio (PDF)"}
        </span>
      </a>
    </div>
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
const ORDRE_SECTIONS = [
  "illustration",
  "apropos",
  "jeunesse",
  "bd",
  "peinture",
  "actualite",
];

// Travaux de démonstration du site, affichés tant qu'aucun travail n'est publié depuis l'admin
const TRAVAUX_STATIQUES: PortfolioWork[] = staticPortfolioWorks().map((w, i) => ({
  ...w,
  id: `static-${i}`,
}));

// Petite illustration pour chaque service (même ordre que la liste des services)
const ICONES_SERVICES = [
  BookOpen,
  Palette,
  UserRound,
  BookMarked,
  ScanFace,
  Paintbrush,
  Megaphone,
  PenTool,
  GraduationCap,
];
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
  | { kind: "case"; title?: L; subtitle?: L; figs: Fig[]; desc: L }
  | { kind: "actu"; id: string; title: L; desc?: L; figs: Fig[]; video?: string }
  | { kind: "services" };

// Bouton de la section À propos : ouvre la modale de tous les services
function BoutonServices({ onOpen }: { onOpen: () => void }) {
  const lang = useLang();
  return (
    <div className={styles.servicesActions}>
      <button type="button" className={styles.btnServices} onClick={onOpen}>
        <span>{lang === "fr" ? "Voir mes services" : "See my services"}</span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </button>
    </div>
  );
}

// Bande dessinée : toutes les couvertures sur une seule rangée horizontale
type BdItem = { title: L; figs: Fig[]; desc?: L; subtitle?: L };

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
      it.subtitle = b.subtitle;
    }
  }
  return items;
}

function MurOeuvres({ blocks, onOpen, onOpenCase }: {
  blocks: Block[];
  onOpen: (fig: Fig) => void;
  onOpenCase: (m: Modale) => void;
}) {
  const lang = useLang();
  const items = groupesBd(blocks);
  return (
    <div className={styles.mur}>
      {items.map((it, i) => {
        const fig = it.figs[0];
        if (!fig) return null;
        const ouvrir = it.desc
          ? () =>
              onOpenCase({
                kind: "case",
                title: it.title,
                subtitle: it.subtitle,
                figs: it.figs,
                desc: it.desc!,
              })
          : () => onOpen(fig);
        return (
          <figure className={styles.oeuvre} key={i}>
            <Image
              src={fig.src}
              alt={fig.alt}
              width={fig.w}
              height={fig.h}
              sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 100vw"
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

// Albums jeunesse : grille de cartes avec titre et sous-titre (façon « Les invités »)
function GrilleJeunesse({
  blocks,
  onOpenCase,
}: {
  blocks: Block[];
  onOpenCase: (m: Modale) => void;
}) {
  const lang = useLang();
  const items = groupesBd(blocks);
  return (
    <div className={styles.invitesGrille}>
      {items.map((it, i) => {
        const fig = it.figs[0];
        if (!fig) return null;
        const ouvrir = () =>
          onOpenCase({
            kind: "case",
            title: it.title,
            subtitle: it.subtitle,
            figs: it.figs,
            desc: it.desc ?? { fr: "", en: "" },
          });
        return (
          <button
            type="button"
            key={i}
            className={styles.inviteCarte}
            onClick={ouvrir}
          >
            <span className={styles.inviteImage}>
              <Image
                src={fig.src}
                alt={fig.alt}
                width={fig.w}
                height={fig.h}
                sizes="(min-width: 768px) 30vw, 45vw"
              />
            </span>
            <span className={styles.inviteBas}>
              <span className={styles.inviteTexte}>
                <span className={styles.inviteTitre}>{it.title[lang]}</span>
                {it.subtitle &&
                  (it.subtitle.fr.trim() || it.subtitle.en.trim()) && (
                    <span className={styles.inviteSousTitre}>
                      {it.subtitle[lang]}
                    </span>
                  )}
              </span>
              <span className={styles.inviteFleche} aria-hidden="true">
                <Fleche />
              </span>
            </span>
          </button>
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
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <T t={it} />
                  </li>
                ))}
              </ul>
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
  id: string;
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
    if (b.t === "h3") evs.push({ id: hashId(b.text.fr), title: b.text, figs: [] });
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
      id: n.id,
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

// Logos des réseaux pour le partage (tracés simples, couleur du bouton)
function IconeWhatsApp() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}
function IconeFacebook() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
    </svg>
  );
}
function IconeInstagram() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}
function IconeTikTok() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}
function IconeX() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}
function IconeLinkedIn() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
function IconeLien() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
function IconeCopie() {
  return (
    <svg className={styles.partageIcone} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

// Icône d'un réseau social du profil
function IconeReseau({ reseau }: { reseau: SocialKey }) {
  switch (reseau) {
    case "facebook":
      return <IconeFacebook />;
    case "instagram":
      return <IconeInstagram />;
    case "tiktok":
      return <IconeTikTok />;
    default:
      return <IconeX />;
  }
}

// Liens vers les réseaux sociaux de Plachiki Benali
function ReseauxSociaux() {
  return (
    <div className={styles.reseaux}>
      {SOCIALS.map((s) => (
        <a
          key={s.key}
          className={styles.reseau}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${s.nom} — Plachiki Benali`}
          title={s.nom}
        >
          <IconeReseau reseau={s.key} />
        </a>
      ))}
    </div>
  );
}

// Boutons de partage affichés dans la modale d'une actualité
function Partage({ lang, id }: { lang: Lang; id: string }) {
  const [copie, setCopie] = useState(false);
  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/actualites/${encodeURIComponent(id)}`
      : "";
  const reseaux = [
    {
      nom: "WhatsApp",
      icone: <IconeWhatsApp />,
      href: `https://wa.me/?text=${encodeURIComponent(url)}`,
    },
    {
      nom: "Facebook",
      icone: <IconeFacebook />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      nom: "X",
      icone: <IconeX />,
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`,
    },
    {
      nom: "LinkedIn",
      icone: <IconeLinkedIn />,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ];
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {}
  };
  return (
    <div className={styles.partage}>
      <span className={styles.partageTitre}>{lang === "fr" ? "Partager" : "Share"}</span>
      <div className={styles.partageLiens}>
        {reseaux.map((r) => (
          <a
            key={r.nom}
            className={styles.partageBtn}
            href={r.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {r.icone}
            {r.nom}
          </a>
        ))}
        <button type="button" className={styles.partageBtn} onClick={copier}>
          {copie ? <IconeCopie /> : <IconeLien />}
          {copie
            ? lang === "fr"
              ? "Lien copié"
              : "Link copied"
            : lang === "fr"
              ? "Copier le lien"
              : "Copy link"}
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

export default function PortfolioPage({
  actuId,
  pdfUrl,
}: { actuId?: string; pdfUrl?: string | null } = {}) {
  const [lang, setLang] = useState<Lang>("fr");
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("accueil");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [light, setLight] = useState<Fig | null>(null);
  const [news, setNews] = useState<NewsItem[] | null>(null);
  const [travaux, setTravaux] = useState<PortfolioWork[] | null>(null);
  const [modale, setModale] = useState<Modale | null>(null);
  const [modaleFermeture, setModaleFermeture] = useState(false);
  const [lightFermeture, setLightFermeture] = useState(false);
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
        // Collection absente ou accès refusé : on garde les actualités statiques
        console.warn("Actualités Firestore indisponibles, repli statique.", err);
      }
    };
    void charger();
    return () => {
      active = false;
    };
  }, []);

  // Travaux des sections Illustration, Jeunesse, BD et Peinture publiés depuis l'admin
  useEffect(() => {
    let active = true;
    const charger = async () => {
      try {
        if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
          // Pas de Firebase : on garde les travaux statiques
          if (active) {
            setTravaux(TRAVAUX_STATIQUES);
            setSeen((prev) => {
              const next = new Set(prev);
              for (const w of PORTFOLIO_WORK_SECTIONS) next.add(w.id);
              return next;
            });
          }
          return;
        }
        const { db } = getFirebase();
        const snap = await getDocs(collection(db, "portfolioWorks"));
        const data = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((w) => {
            const item = w as Partial<PortfolioWork>;
            return isPortfolioWorkSection(item.section);
          }) as PortfolioWork[];
        const publies = data
          .filter((w) => (w.status || "published") === "published")
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        // Base vide : on n'affiche rien ; base pleine : on affiche les travaux publiés
        if (active) {
          setTravaux(publies);
          // Les sections chargées après le premier rendu doivent être visibles
          // même si l'observateur d'intersection les a manquées.
          setSeen((prev) => {
            const next = new Set(prev);
            for (const w of PORTFOLIO_WORK_SECTIONS) next.add(w.id);
            return next;
          });
        }
      } catch (err) {
        // Lecture Firestore échouée : on garde les travaux statiques
        console.warn("Travaux Firestore indisponibles, repli statique.", err);
        if (active) {
          setTravaux(TRAVAUX_STATIQUES);
          setSeen((prev) => {
            const next = new Set(prev);
            for (const w of PORTFOLIO_WORK_SECTIONS) next.add(w.id);
            return next;
          });
        }
      }
    };
    void charger();
    return () => {
      active = false;
    };
  }, []);

  // Lien direct vers une actualité : on ouvre sa modale
  const [actuOuverte, setActuOuverte] = useState(false);
  useEffect(() => {
    if (!actuId || actuOuverte) return;
    const section = SECTIONS.find((s) => s.id === "actualite");
    const evs = news
      ? newsEnEvenements(news)
      : section
        ? groupesActualite(section.blocks)
        : [];
    const ev = evs.find((e) => e.id === actuId);
    if (!ev) return;
    setActuOuverte(true);
    setActive("actualite");
    setModale({ kind: "actu", ...ev });
  }, [actuId, news, actuOuverte]);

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
      setSeen((prev) => (prev.has(hash) ? prev : new Set(prev).add(hash)));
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
      setSurHero(window.scrollY < window.innerHeight - 96);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
    document
      .querySelectorAll<HTMLElement>("[data-section]")
      .forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [travaux, news]);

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
      setActive("accueil");
      history.replaceState(null, "", "#accueil");
      window.scrollTo({ top: 0 });
      return;
    }

    setSeen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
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

  // Sections affichées : pour les 4 sections de travaux, on affiche les travaux
  // publiés depuis l'admin, ou les travaux statiques si aucun n'est publié.
  const sections = SECTIONS.flatMap((s) => {
    // La section Services n'est plus affichée dans la page : la liste est dans la modale
    if (s.id === "services") return [];
    if (!isPortfolioWorkSection(s.id)) return [s];
    // En chargement (travaux non encore lus), on n'affiche rien
    if (travaux === null) return [];
    const items = travaux.filter((w) => w.section === s.id);
    if (!items.length) return [];
    return [{ ...s, blocks: workBlocks(items) }];
  });
  // À propos se place juste en dessous de la section Illustration
  sections.sort(
    (a, b) => ORDRE_SECTIONS.indexOf(a.id) - ORDRE_SECTIONS.indexOf(b.id),
  );

  const sectionsVides = new Set<string>(
    PORTFOLIO_WORK_SECTIONS.map((w) => w.id).filter(
      (id) => !sections.some((s) => s.id === id),
    ),
  );
  const menu = MENU.filter((m) => m.id !== "services").flatMap((m) => {
    if (m.children) {
      const children = m.children.filter((c) => !sectionsVides.has(c.id));
      return children.length ? [{ ...m, children }] : [];
    }
    return sectionsVides.has(m.id) ? [] : [m];
  });

  // Section Services : titre et liste des services pour la modale de la section À propos
  const sectionServices = SECTIONS.find((s) => s.id === "services");
  const services: L[] = (sectionServices?.blocks ?? []).flatMap((b) =>
    b.t === "ul" ? b.items : [],
  );

  return (
    <LangContext.Provider value={lang}>
      <div className={styles.root}>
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
              {menu.map((m, i) => (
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
                {menu.filter((m) => COL_GAUCHE.includes(m.id)).map((m) => (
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
                {menu.filter((m) => COL_DROITE.includes(m.id)).map((m) => (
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
              <ReseauxSociaux />
              <span>© {new Date().getFullYear()}</span>
            </div>
          </div>
        </div>

        <header id="accueil" data-section className={styles.hero}>
          <div className={styles.heroFond} aria-hidden="true">
            <Image
              src="/portfolio/05-la-violoniste.jpg"
              alt=""
              fill
              sizes="100vw"
            />
          </div>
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
                <button
                  type="button"
                  className={styles.btnPlein}
                  onClick={() => setModale({ kind: "services" })}
                >
                  <span>
                    <T t={HERO.cta} />
                  </span>
                  <span className={styles.dot} aria-hidden="true">
                    <Fleche />
                  </span>
                </button>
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

        {sections.map((s) => (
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
            ) : isPortfolioWorkSection(s.id) ? (
              s.id === "jeunesse" ? (
                <GrilleJeunesse blocks={s.blocks} onOpenCase={setModale} />
              ) : (
                <MurOeuvres
                  blocks={s.blocks}
                  onOpen={setLight}
                  onOpenCase={setModale}
                />
              )
            ) : s.bio ? (
              <div className={styles.bio}>
                <Figure fig={s.bio.portrait} onOpen={setLight} legende={false} />
                <div>
                  <Blocks
                    blocks={s.bio.blocks}
                    onOpen={setLight}
                    onOpenCase={setModale}
                  />
                  <BoutonServices
                    onOpen={() => setModale({ kind: "services" })}
                  />
                  {pdfUrl && <BoutonPdf />}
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
            {pdfUrl && <BoutonPdf />}
            <div className={styles.piedBas}>
              <span>© {new Date().getFullYear()}</span>
              <ReseauxSociaux />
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
              modale.kind === "actu"
                ? modale.title[lang]
                : modale.kind === "services"
                  ? lang === "fr"
                    ? "Mes services"
                    : "My services"
                  : "Fiche de l’œuvre"
            }
            onClick={() => setModaleFermeture(true)}
          >
            {modale.kind === "actu" ? (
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
                <h3 className={styles.modalTitre}>
                  <T t={modale.title} />
                </h3>
                {modale.desc && (
                  <p className={styles.modalTexte}>
                    <T t={modale.desc} />
                  </p>
                )}
                <Partage lang={lang} id={modale.id} />
                <div className={styles.modalImages}>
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
                {modale.video && (
                  <video
                    className={styles.modalVideo}
                    controls
                    playsInline
                    preload="metadata"
                    src={modale.video}
                  />
                )}
              </div>
            ) : modale.kind === "services" ? (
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
                <h3 className={styles.modalTitre}>
                  <T
                    t={
                      sectionServices?.title ?? {
                        fr: "Mes services",
                        en: "My services",
                      }
                    }
                  />
                </h3>
                <ul className={styles.modalServices}>
                  {services.map((it, i) => {
                    const Icone = ICONES_SERVICES[i] ?? Sparkles;
                    return (
                      <li key={i}>
                        <span className={styles.serviceIcone} aria-hidden="true">
                          <Icone strokeWidth={1.6} />
                        </span>
                        <T t={it} />
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <div
                className={`${styles.modalCarte} ${styles.modalCarteOeuvre}`}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className={`${styles.modalFermer} ${styles.modalFermerOeuvre}`}
                  onClick={() => setModaleFermeture(true)}
                  aria-label="Fermer"
                >
                  <IconeFermer />
                </button>
                <div className={styles.oeuvreGrille}>
                  {modale.figs[0] && (
                    <div className={styles.oeuvreCouverture}>
                      <Image
                        src={modale.figs[0].src}
                        alt={modale.figs[0].alt}
                        width={modale.figs[0].w}
                        height={modale.figs[0].h}
                        sizes="(min-width: 820px) 50vw, 90vw"
                      />
                    </div>
                  )}
                  <div className={styles.oeuvreInfos}>
                    {modale.title && (
                      <h3 className={styles.oeuvreTitre}>
                        <T t={modale.title} />
                      </h3>
                    )}
                    {modale.subtitle &&
                      (modale.subtitle.fr.trim() ||
                        modale.subtitle.en.trim()) && (
                        <p className={styles.oeuvreSousTitre}>
                          <T t={modale.subtitle} />
                        </p>
                      )}
                    {(modale.desc.fr.trim() || modale.desc.en.trim()) && (
                      <p className={styles.oeuvreTexte}>
                        <T t={modale.desc} />
                      </p>
                    )}
                    {modale.figs.length > 1 && (
                      <div className={styles.oeuvreSerie}>
                        {modale.figs.slice(1).map((f, i) => (
                          <Image
                            key={`${f.src}-${i}`}
                            src={f.src}
                            alt={f.alt}
                            width={f.w}
                            height={f.h}
                            sizes="(min-width: 820px) 22vw, 45vw"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </LangContext.Provider>
  );
}
