import type { MetadataRoute } from "next";
import { api, getCategories } from "@/lib/api";

export const dynamic = "force-dynamic"; // needs the API at request time, not build time

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [categories, ads] = await Promise.all([
    getCategories(),
    api<{ id: number; slug: string; updated_at: string }[]>("/meta/sitemap", { next: { revalidate: 3600 } }),
  ]);
  const catUrls = categories.flatMap((c) => [
    { url: `${base}/ads?category=${c.slug}`, changeFrequency: "hourly" as const },
    ...c.subcategories.map((s) => ({ url: `${base}/ads?category=${c.slug}&subcategory=${s.slug}`, changeFrequency: "daily" as const })),
  ]);
  return [
    { url: base, changeFrequency: "hourly" },
    ...catUrls,
    ...ads.map((a) => ({ url: `${base}/ad/${a.slug}-${a.id}`, lastModified: a.updated_at })),
  ];
}
