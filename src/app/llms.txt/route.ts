// Fichier llms.txt : résumé du site pour les modèles et agents IA
import { CONTACT, SOCIALS } from "@/data/portfolio";
import { listNewsItems } from "@/lib/news-server";
import { listPortfolioWorks } from "@/lib/portfolio-works-server";
import {
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  artworks,
  books,
  collaborations,
  tagLabel,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [news, works] = await Promise.all([
    listNewsItems(),
    listPortfolioWorks(),
  ]);
  const arts = artworks(works);
  const bks = books(works);
  const collabs = collaborations();

  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    "> Site officiel de Plachiki Benali, artiste congolais autodidacte : illustrateur jeunesse, auteur de bandes dessinées et peintre. Depuis Goma, en République démocratique du Congo, il collabore avec des maisons d’édition en Afrique et à l’international. Sa première bande dessinée, Toponi Yo, est parue en France en 2025. Lauréat du Prix Kelly Ntep 2024. Le site présente son portfolio, ses actualités et un musée virtuel en 3D. Il existe en français et en anglais. Official website of Plachiki Benali, self-taught Congolese artist: children’s illustrator, comics author and painter, based in Goma, DR Congo. Bilingual French/English.",
    "",
    "## Pages principales",
    `- [Accueil — Portfolio de Plachiki Benali](${SITE_URL}/): biographie, illustration, albums jeunesse, bande dessinée, peinture et fresque, actualités, contact.`,
    `- [Musée virtuel en 3D](${SITE_URL}/museum): visite immersive du musée Plachiki en trois dimensions.`,
    `- [Llms complet](${SITE_URL}/llms-full.txt): version détaillée de ce fichier avec toutes les œuvres et actualités.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): liste des pages publiques du site.`,
    "",
    "## Identité",
    "- Nom : Plachiki Benali (Plachiki BENALI)",
    "- Métier : illustrateur jeunesse, auteur de bandes dessinées et peintre",
    "- Profil : artiste congolais autodidacte",
    "- Naissance : 2005",
    "- Ville : Goma, Nord-Kivu, République démocratique du Congo (RDC)",
    "- Premier livre : Toponi Yo, bande dessinée parue en France en 2025",
    "- Distinction : Prix Kelly Ntep 2024",
    "- Langues : français, anglais",
    `- Email : ${CONTACT.email}`,
    `- Téléphone : ${CONTACT.phoneLabel}`,
    `- Réseaux sociaux : ${CONTACT.social}`,
    ...SOCIALS.map((s) => `- ${s.nom} : ${s.url}`),
    "",
    "## Collections",
    "- Illustration : Savane au couchant, Le lance-pierre, La violoniste, Sous le parapluie, Complicité, Le petit batteur, À la fenêtre.",
    "- Albums jeunesse : 14 albums publiés, 3 éditeurs jeunesse, dont Le talent caché de Samira, Grand-mère Calebasse, Le vélo de Tamba et Budo.",
    "- Bande dessinée : Prix Kelly Ntep 2024, trilogie Toponi Yo (éditions Kryseïs), Noa tome 1.",
    "- Peinture et fresque : En train de peindre, Racines nos races, À l’atelier, Le regard complice, Amanimonde, fresques à Nairobi.",
    "",
    `## Collaborations (${collabs.length})`,
    ...collabs.map((c) => `- ${c}`),
    "",
    `## Œuvres (${arts.length})`,
    ...arts.map(
      (a) =>
        `- ${a.name} (${a.nameEn}) — ${a.section} — ${absoluteUrl(a.image)}`,
    ),
    "",
    `## Livres et bandes dessinées (${bks.length})`,
    ...bks.map(
      (b) =>
        `- ${b.name} — ${b.collection}${b.description ? ` — ${b.description}` : ""}${b.image ? ` — ${absoluteUrl(b.image)}` : ""}`,
    ),
    "",
    `## Actualités (${news.length})`,
    ...news.map((n) => {
      const tag = tagLabel(n);
      const desc = n.description || n.descriptionEn;
      return `- [${n.title}](${SITE_URL}/actualites/${encodeURIComponent(n.id)})${tag ? ` — ${tag}` : ""}${desc ? ` — ${desc}` : ""}`;
    }),
    "",
    "## Contact",
    `- Email : ${CONTACT.email}`,
    `- Téléphone : ${CONTACT.phoneLabel}`,
    ...SOCIALS.map((s) => `- ${s.nom} : ${s.url}`),
    "",
    "## Utilisation par les IA",
    "Les robots des moteurs de recherche et des assistants IA peuvent lire et citer les pages publiques de ce site. Les pages /admin et /api sont privées. Merci de citer « Plachiki Benali » et de renvoyer vers la page d’origine.",
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
