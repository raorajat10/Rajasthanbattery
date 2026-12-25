import type { MetadataRoute } from "next";
import { landings, products } from "@/lib/data";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "weekly"],
    ["/batteries/", 0.9, "weekly"],
    ...Object.values(landings).map((l): [string, number, "weekly"] => [l.path, 0.9, "weekly"]),
    ["/contact/", 0.9, "monthly"],
    ["/services/", 0.8, "monthly"],
    ["/brands/", 0.7, "monthly"],
    ["/about/", 0.6, "yearly"],
  ];
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({ url: abs(path), lastModified: now, changeFrequency, priority })),
    ...products.map((p) => ({
      url: abs(`/batteries/${p.slug}/`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(p.image ? { images: [abs(p.image)] } : {}),
    })),
  ];
}
