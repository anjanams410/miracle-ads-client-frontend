import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { landingUrl } from "@/lib/seo";

export const dynamic = "force-dynamic"; // needs the API at request time, not build time

type Count = { category: string; subcategory: string; district: string; count: number };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [counts, ads] = await Promise.all([
    api<Count[]>("/meta/landing-counts", { next: { revalidate: 600 } }),
    api<{ id: number; slug: string; updated_at: string }[]>("/meta/sitemap", { next: { revalidate: 3600 } }),
  ]);
  // only landing pages that actually have ads (empty pages are noindex)
  const landing = new Set<string>();
  for (const c of counts) {
    landing.add(landingUrl(c.category));
    landing.add(landingUrl(c.category, c.subcategory));
    landing.add(landingUrl(c.category, null, c.district));
    landing.add(landingUrl(c.category, c.subcategory, c.district));
  }
  return [
    { url: base, changeFrequency: "hourly" },
    ...[...landing].map((u) => ({ url: base + u, changeFrequency: "daily" as const })),
    ...ads.map((a) => ({ url: `${base}/ad/${a.slug}-${a.id}`, lastModified: a.updated_at })),
    ...["/terms", "/privacy", "/prohibited", "/contact"].map((u) => ({ url: base + u, changeFrequency: "monthly" as const })),
  ];
}
