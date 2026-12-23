import type { Category, District, ListingCard } from "./api";
import { pick, type Lang } from "./i18n";

export function formatPrice(price: number | null): string {
  if (price === null || price === undefined) return "—";
  return "Rs " + price.toLocaleString("en-LK");
}

/** Price, or a salary range when a job ad has "salary up to" (attribute salary_max). */
export function formatPriceRange(price: number | null, attributes?: Record<string, unknown>): string {
  const upTo = attributes?.salary_max;
  if (typeof upTo !== "number" || upTo === price) return formatPrice(price);
  if (price === null || price === undefined) return "≤ " + formatPrice(upTo);
  return `${formatPrice(price)} – ${upTo.toLocaleString("en-LK")}`;
}

export function timeAgo(iso: string | null, lang: Lang): string {
  if (!iso) return "";
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const units: [number, string, string][] = [
    [86400, "d", "දින"],
    [3600, "h", "පැය"],
    [60, "min", "මිනි."],
  ];
  for (const [secs, e, si] of units) {
    if (s >= secs) {
      const n = Math.floor(s / secs);
      return lang === "si" ? `${si} ${n}කට පෙර` : `${n}${e} ago`;
    }
  }
  return lang === "si" ? "දැන්" : "just now";
}

export function adUrl(ad: Pick<ListingCard, "id" | "slug">): string {
  return `/ad/${ad.slug}-${ad.id}`;
}

export function idFromSlug(slugId: string): number | null {
  const m = slugId.match(/-(\d+)$/) || slugId.match(/^(\d+)$/);
  return m ? Number(m[1]) : null;
}

export function districtName(districts: District[], slug: string, lang: Lang): string {
  return pick(districts.find((d) => d.slug === slug)?.label, lang) || slug;
}

export function subName(categories: Category[], cat: string, sub: string, lang: Lang): string {
  const c = categories.find((x) => x.slug === cat);
  return pick(c?.subcategories.find((s) => s.slug === sub)?.label, lang) || sub;
}

/** Short one-line summary of key attributes for cards, e.g. "2016 · Hybrid · 85,000 km". */
export function cardSummary(categories: Category[], ad: ListingCard, lang: Lang): string {
  const c = categories.find((x) => x.slug === ad.category);
  if (!c) return "";
  const keys: Record<string, string[]> = {
    jobs: ["employer", "job_type", "country"],
    vehicles: ["year", "fuel", "mileage"],
    property: ["offer_type", "bedrooms", "land_size"],
  };
  const parts: string[] = [];
  for (const key of keys[ad.category] || []) {
    const v = ad.attributes[key];
    if (v === undefined || v === null || v === "") continue;
    const f = c.fields.find((x) => x.key === key);
    if (f?.type === "select") parts.push(pick(f.options?.find((o) => o.value === v)?.label, lang));
    else if (key === "mileage") parts.push(`${Number(v).toLocaleString("en-LK")} km`);
    else if (key === "land_size") parts.push(`${v} ${lang === "si" ? "පර්චස්" : "perches"}`);
    else if (key === "bedrooms") parts.push(`${v} ${lang === "si" ? "නිදන කාමර" : "beds"}`);
    else parts.push(String(v));
  }
  return parts.join(" · ");
}
