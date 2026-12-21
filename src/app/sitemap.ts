import type { MetadataRoute } from "next";
import { listNewsItems } from "@/lib/news-server";
import { SITE_URL, absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const news = await listNewsItems();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      images: [
        absoluteUrl("/portfolio/02-savane-au-couchant.jpg"),
        absoluteUrl("/portfolio/05-la-violoniste.jpg"),
      ],
    },
    {
      url: `${SITE_URL}/museum`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [absoluteUrl("/images/museum-preview.jpg")],
    },
    ...news.map((n) => {
      const image = n.image || n.images?.[0];
      const updated = n.updatedAt || n.createdAt;
      const lastModified = updated ? new Date(updated) : now;
      return {
        url: `${SITE_URL}/actualites/${encodeURIComponent(n.id)}`,
        lastModified: Number.isNaN(lastModified.getTime()) ? now : lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.6,
        ...(image ? { images: [absoluteUrl(image)] } : {}),
      };
    }),
  ];
}
