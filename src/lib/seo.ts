// Données SEO partagées : URL du site, métadonnées et données structurées (JSON-LD)
import { CONTACT, SECTIONS, SOCIALS } from "@/data/portfolio";
import { NEWS_TAGS, type NewsItem } from "./news";
import type { PortfolioWork } from "./portfolio-works";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://plachikibenali.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Plachiki Museum";
export const PERSON_NAME = "Plachiki Benali";
export const PERSON_ID = `${SITE_URL}/#plachiki-benali`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const HOME_TITLE =
  "Plachiki Benali, illustrateur jeunesse, auteur de bande dessinée et peintre";
export const HOME_DESCRIPTION =
  "Plachiki Benali, illustrateur jeunesse, auteur de bandes dessinées et peintre congolais autodidacte à Goma (RDC). Portfolio, livres et collaborations.";
export const MUSEUM_TITLE = "Musée virtuel en 3D";
export const MUSEUM_DESCRIPTION =
  "Visitez le musée virtuel 3D de Plachiki Benali : entrez dans les salles, observez les œuvres de près et découvrez leurs histoires.";

export const OG_IMAGE = {
  url: "/images/museum-preview.jpg",
  width: 2561,
  height: 1902,
  alt: "Plachiki Museum - Musée virtuel en 3D",
};

export const KEYWORDS = [
  "Plachiki Benali",
  "Plachiki",
  "plachikibenali.com",
  "site officiel de Plachiki Benali",
  "artiste visuel",
  "artiste congolais",
  "artiste autodidacte",
  "Goma",
  "RD Congo",
  "auteur de bande dessinée",
  "illustrateur",
  "illustrateur jeunesse",
  "peintre",
  "peinture",
  "fresque",
  "albums jeunesse",
  "maisons d’édition",
  "éditions Akoma Mba",
  "éditions Calebasse",
  "éditions Le Francolin",
  "éditions Kryseïs",
  "Keyfram",
  "eKitabu",
  "Isolele",
  "Agapao-Vision",
  "Prix Kelly Ntep 2024",
  "Toponi Yo",
  "Noa tome 1",
  "musée virtuel 3D",
  "Plachiki Museum",
  "artiste de Goma",
  "artiste RDC",
];

export const HOME_KEYWORDS = [
  ...KEYWORDS,
  "portfolio",
  "Savane au couchant",
  "La violoniste",
  "Le lance-pierre",
];

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export type ArtworkInfo = {
  name: string;
  nameEn: string;
  image: string;
  width: number;
  height: number;
  section: string;
  sectionEn: string;
};

function sectionTitle(id: string): { fr: string; en: string } {
  return SECTIONS.find((s) => s.id === id)?.title ?? { fr: id, en: id };
}

// Toutes les œuvres exposées dans le portfolio (sans doublon).
// Si des travaux publiés depuis l'admin sont fournis, ils remplacent les données statiques.
export function artworks(works?: PortfolioWork[]): ArtworkInfo[] {
  if (works?.length) {
    return works
      .filter((w) => !!w.coverImage)
      .map((w) => {
        const title = sectionTitle(w.section);
        const fr = (w.titleFr || "").trim();
        return {
          name: fr,
          nameEn: (w.titleEn || "").trim() || fr,
          image: w.coverImage,
          width: 1200,
          height: 800,
          section: title.fr,
          sectionEn: title.en,
        };
      });
  }
  const seen = new Set<string>();
  const out: ArtworkInfo[] = [];
  for (const s of SECTIONS) {
    for (const b of s.blocks) {
      if (b.t !== "wall" && b.t !== "case") continue;
      for (const f of b.figs) {
        if (seen.has(f.src)) continue;
        seen.add(f.src);
        const fr = f.caption.fr && f.caption.fr !== "x" ? f.caption.fr : f.alt;
        const en = f.caption.en && f.caption.en !== "x" ? f.caption.en : f.alt;
        out.push({
          name: fr,
          nameEn: en,
          image: f.src,
          width: f.w,
          height: f.h,
          section: s.title.fr,
          sectionEn: s.title.en,
        });
      }
    }
  }
  return out;
}

export type BookInfo = {
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  image?: string;
  collection: string;
};

// Livres et bandes dessinées de Plachiki Benali
export function books(works?: PortfolioWork[]): BookInfo[] {
  if (works?.length) {
    return works.flatMap((w) => {
      if (w.section !== "bd" && w.section !== "jeunesse") return [];
      const fr = (w.titleFr || "").trim();
      if (!fr) return [];
      return [{
        name: fr,
        nameEn: (w.titleEn || "").trim() || fr,
        description: (w.descriptionFr || "").trim() || undefined,
        descriptionEn: (w.descriptionEn || "").trim() || undefined,
        image: w.coverImage || undefined,
        collection: sectionTitle(w.section).fr,
      }];
    });
  }
  const out: BookInfo[] = [];
  const bd = SECTIONS.find((s) => s.id === "bd");
  if (bd) {
    let current: { fr: string; en: string } | null = null;
    for (const b of bd.blocks) {
      if (b.t === "h3") {
        current = b.text;
      } else if (b.t === "case" && current) {
        out.push({
          name: current.fr,
          nameEn: current.en,
          description: b.desc.fr,
          descriptionEn: b.desc.en,
          image: b.figs[0]?.src,
          collection: bd.title.fr,
        });
        current = null;
      }
    }
  }
  const jeunesse = SECTIONS.find((s) => s.id === "jeunesse");
  if (jeunesse) {
    for (const b of jeunesse.blocks) {
      if (b.t !== "wall") continue;
      for (const f of b.figs) {
        out.push({
          name: f.alt,
          nameEn: f.alt,
          image: f.src,
          collection: jeunesse.title.fr,
        });
      }
    }
  }
  return out;
}

// Liste des collaborations reprise du bloc « À propos » (pays · éditeur)
export function collaborations(): string[] {
  const apropos = SECTIONS.find((s) => s.id === "apropos");
  if (!apropos?.bio) return [];
  const out: string[] = [];
  for (const b of apropos.bio.blocks) {
    if (b.t === "ul") out.push(...b.items.map((it) => it.fr));
  }
  return out;
}

export function tagLabel(item: NewsItem): string | undefined {
  return NEWS_TAGS.find((t) => t.key === item.tag)?.label.fr;
}

// --- Données structurées (schema.org) ---

export function personJsonLd() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON_NAME,
    alternateName: ["Plachiki", "Plachiki BENALI"],
    url: `${SITE_URL}/`,
    image: absoluteUrl("/portfolio/03-plachiki-benali.jpg"),
    jobTitle: "Illustrateur jeunesse, auteur de bande dessinée et peintre",
    description:
      "Plachiki Benali, né en 2005, est un artiste congolais autodidacte : illustrateur jeunesse, auteur de bandes dessinées et peintre. Depuis Goma, en République démocratique du Congo, il collabore avec des maisons d’édition en Afrique et à l’international. Sa première bande dessinée, Toponi Yo, est parue en France en 2025. Lauréat du Prix Kelly Ntep 2024.",
    birthDate: "2005",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Goma",
      addressRegion: "Nord-Kivu",
      addressCountry: "CD",
    },
    email: CONTACT.email,
    telephone: CONTACT.phone,
    award: "Prix Kelly Ntep 2024",
    knowsAbout: [
      "Illustration",
      "Illustration jeunesse",
      "Bande dessinée",
      "Peinture",
      "Fresque murale",
      "Littérature jeunesse",
      "Dessin en direct",
      "Ateliers créatifs pour enfants",
    ],
    knowsLanguage: ["fr", "en"],
    sameAs: SOCIALS.filter((s) => s.profil).map((s) => s.url),
    hasOccupation: {
      "@type": "Occupation",
      name: "Illustrateur jeunesse, auteur de bande dessinée et peintre",
    },
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: "Plachiki Museum — Portfolio de Plachiki Benali",
    description:
      "Site officiel de Plachiki Benali : portfolio d'œuvres, actualités et musée virtuel en 3D. Official website of Plachiki Benali: artworks, news and a 3D virtual museum.",
    inLanguage: ["fr", "en"],
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    copyrightHolder: { "@id": PERSON_ID },
  };
}

export function homeJsonLd(works?: PortfolioWork[]) {
  const arts = artworks(works);
  const bks = books(works);
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteJsonLd(),
      personJsonLd(),
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#page`,
        url: `${SITE_URL}/`,
        name: `${PERSON_NAME} — ${SITE_NAME}`,
        description: HOME_DESCRIPTION,
        inLanguage: "fr",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        mainEntity: { "@id": PERSON_ID },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(OG_IMAGE.url),
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          caption: OG_IMAGE.alt,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#oeuvres`,
        name: "Œuvres de Plachiki Benali",
        numberOfItems: arts.length,
        itemListOrder: "https://schema.org/ItemListUnordered",
        isPartOf: { "@id": `${SITE_URL}/#page` },
        itemListElement: arts.map((a, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "VisualArtwork",
            name: a.name,
            alternateName: a.nameEn,
            url: absoluteUrl(a.image),
            image: absoluteUrl(a.image),
            width: a.width,
            height: a.height,
            genre: a.section,
            creator: { "@id": PERSON_ID },
          },
        })),
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#livres`,
        name: "Livres et bandes dessinées de Plachiki Benali",
        numberOfItems: bks.length,
        isPartOf: { "@id": `${SITE_URL}/#page` },
        itemListElement: bks.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Book",
            name: b.name,
            alternateName: b.nameEn,
            ...(b.description ? { description: b.description } : {}),
            ...(b.image ? { image: absoluteUrl(b.image) } : {}),
            author: { "@id": PERSON_ID },
            illustrator: { "@id": PERSON_ID },
            bookSeries: b.collection,
          },
        })),
      },
    ],
  };
}

export function museumJsonLd() {
  const url = `${SITE_URL}/museum`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteJsonLd(),
      personJsonLd(),
      {
        "@type": "ArtGallery",
        "@id": `${url}#musee`,
        name: "Plachiki Museum — Musée virtuel 3D",
        alternateName: "Plachiki Museum",
        url,
        description: MUSEUM_DESCRIPTION,
        image: absoluteUrl(OG_IMAGE.url),
        inLanguage: ["fr", "en"],
        isAccessibleForFree: true,
        founder: { "@id": PERSON_ID },
        curator: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: `${MUSEUM_TITLE} — ${SITE_NAME}`,
        description: MUSEUM_DESCRIPTION,
        inLanguage: "fr",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": `${url}#musee` },
        mainEntity: { "@id": `${url}#musee` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(OG_IMAGE.url),
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          caption: OG_IMAGE.alt,
        },
        breadcrumb: { "@id": `${url}#fil` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#fil`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: MUSEUM_TITLE,
            item: url,
          },
        ],
      },
    ],
  };
}

export function newsJsonLd(item: NewsItem, url: string) {
  const image = item.image || item.images?.[0];
  const desc = item.description || item.descriptionEn || undefined;
  const section = tagLabel(item);
  return {
    "@context": "https://schema.org",
    "@graph": [
      personJsonLd(),
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: item.title,
        name: item.title,
        ...(desc ? { description: desc } : {}),
        ...(image ? { image: [absoluteUrl(image)] } : {}),
        inLanguage: "fr",
        ...(item.createdAt ? { datePublished: item.createdAt } : {}),
        ...(item.updatedAt || item.createdAt
          ? { dateModified: item.updatedAt || item.createdAt }
          : {}),
        ...(section ? { articleSection: section } : {}),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#fil`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: PERSON_NAME,
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: item.title,
            item: url,
          },
        ],
      },
    ],
  };
}

