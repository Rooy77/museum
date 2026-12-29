// Fichier llms-full.txt : contenu détaillé du site pour les modèles et agents IA
import { CONTACT, SECTIONS, SOCIALS } from "@/data/portfolio";
import { listNewsItems } from "@/lib/news-server";
import { listPortfolioWorks } from "@/lib/portfolio-works-server";
import { NEWS_TAGS } from "@/lib/news";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [news, works] = await Promise.all([
    listNewsItems(),
    listPortfolioWorks(),
  ]);
  const lines: string[] = [
    `# ${SITE_NAME} — contenu complet`,
    "",
    `Site officiel : ${SITE_URL}/`,
    `Musée virtuel 3D : ${SITE_URL}/museum`,
    "",
    "## Texte du site (français et anglais)",
  ];

  for (const s of SECTIONS) {
    lines.push("", `### ${s.title.fr} / ${s.title.en}`);
    const sectionWorks = works.filter((w) => w.section === s.id);
    if (sectionWorks.length) {
      for (const w of sectionWorks) {
        lines.push(
          "",
          `#### ${w.titleFr}${w.titleEn ? ` / ${w.titleEn}` : ""}`,
        );
        if (w.subtitleFr || w.subtitleEn) {
          lines.push(`- ${w.subtitleFr ?? ""} / ${w.subtitleEn ?? ""}`);
        }
        if (w.descriptionFr || w.descriptionEn) {
          lines.push(`- ${w.descriptionFr ?? ""} / ${w.descriptionEn ?? ""}`);
        }
        const images = [w.coverImage, ...(w.images ?? [])].filter(Boolean);
        if (images.length) {
          lines.push(
            `- Images : ${images.map((u) => absoluteUrl(u)).join(", ")}`,
          );
        }
      }
      continue;
    }
    if (s.bio) {
      for (const b of s.bio.blocks) {
        if (b.t === "p" || b.t === "h3") {
          lines.push(`- ${b.text.fr} / ${b.text.en}`);
        } else if (b.t === "ul") {
          for (const it of b.items) {
            lines.push(`- ${it.fr} / ${it.en}`);
          }
        }
      }
    }
    for (const b of s.blocks) {
      if (b.t === "p" || b.t === "h3") {
        lines.push(`- ${b.text.fr} / ${b.text.en}`);
      } else if (b.t === "ul") {
        for (const it of b.items) {
          lines.push(`- ${it.fr} / ${it.en}`);
        }
      } else if (b.t === "case") {
        lines.push(`- ${b.desc.fr} / ${b.desc.en}`);
      } else if (b.t === "wall") {
        lines.push(
          `- Images : ${b.figs
            .map((f) => `${f.alt} (${absoluteUrl(f.src)})`)
            .join(", ")}`,
        );
      }
    }
  }

  lines.push("", "## Actualités");
  for (const n of news) {
    const tag = NEWS_TAGS.find((t) => t.key === n.tag);
    lines.push(
      "",
      `### ${n.title}`,
      `- URL : ${SITE_URL}/actualites/${encodeURIComponent(n.id)}`,
    );
    if (n.titleEn) lines.push(`- Titre anglais : ${n.titleEn}`);
    if (tag) lines.push(`- Catégorie : ${tag.label.fr} / ${tag.label.en}`);
    if (n.description) lines.push(`- Description : ${n.description}`);
    if (n.descriptionEn) lines.push(`- Description anglaise : ${n.descriptionEn}`);
    if (n.image) lines.push(`- Image : ${absoluteUrl(n.image)}`);
  }

  lines.push(
    "",
    "## Contact",
    `- Email : ${CONTACT.email}`,
    `- Téléphone : ${CONTACT.phoneLabel}`,
    `- Réseaux sociaux : ${CONTACT.social}`,
    ...SOCIALS.map((s) => `- ${s.nom} : ${s.url}`),
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
