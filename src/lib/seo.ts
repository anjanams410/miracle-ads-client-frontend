// SEO landing pages (MA-802 / MA-306): /vehicles, /vehicles/cars, /vehicles/colombo, /vehicles/cars/colombo
import type { Category, District } from "./api";

export type Landing = { category: Category; sub?: Category["subcategories"][number]; district?: District };

export function landingUrl(category: string, subcategory?: string | null, district?: string | null): string {
  return "/" + [category, subcategory, district].filter(Boolean).join("/");
}

/** Clean URL for a search that only has category / subcategory / district, else null. */
export function cleanUrlFor(params: Record<string, string>): string | null {
  const keys = Object.keys(params).filter((k) => params[k] && k !== "page");
  if (!params.category || keys.some((k) => !["category", "subcategory", "district"].includes(k))) return null;
  return landingUrl(params.category, params.subcategory, params.district);
}

/** Parse /[category]/[[...rest]] into a landing, or null (-> 404). */
export function parseLanding(categories: Category[], districts: District[], category: string, rest: string[] = []): Landing | null {
  const cat = categories.find((c) => c.slug === category);
  if (!cat || rest.length > 2) return null;
  const subOf = (s: string) => cat.subcategories.find((x) => x.slug === s);
  const distOf = (s: string) => districts.find((d) => d.slug === s);
  if (rest.length === 0) return { category: cat };
  if (rest.length === 1) {
    const sub = subOf(rest[0]);
    if (sub) return { category: cat, sub };
    const district = distOf(rest[0]);
    return district ? { category: cat, district } : null;
  }
  const sub = subOf(rest[0]);
  const district = distOf(rest[1]);
  return sub && district ? { category: cat, sub, district } : null;
}

export function landingTitle(l: Landing, lang: "en" | "si"): string {
  const what = (l.sub || l.category).label;
  if (lang === "en") {
    const where = l.district ? l.district.label.en : "Sri Lanka";
    if (l.category.slug === "jobs") {
      const name = l.sub ? (/jobs$/i.test(what.en) ? what.en : `${what.en} jobs`) : "Jobs";
      return `${name} in ${where}`;
    }
    if (l.category.slug === "property") return `${what.en} for sale and rent in ${where}`;
    return `${what.en} for sale in ${where}`;
  }
  const where = l.district ? l.district.label.si : "ශ්‍රී ලංකාවේ";
  if (l.category.slug === "jobs") {
    const name = l.sub ? (what.si.includes("රැකියා") ? what.si : `${what.si} රැකියා`) : "රැකියා";
    return `${where} ${name}`;
  }
  if (l.category.slug === "property") return `${where} ${what.si} විකිණීමට සහ කුලියට`;
  return `${where} ${what.si} විකිණීමට`;
}

export function landingIntro(l: Landing, count: number, lang: "en" | "si"): string {
  const title = landingTitle(l, lang);
  return lang === "en"
    ? `${count.toLocaleString()} ${title.charAt(0).toLowerCase() + title.slice(1)}. Every ad is checked by our team before it goes live. Contact sellers directly by phone or WhatsApp.`
    : `${title} – දැන්වීම් ${count.toLocaleString()}. සෑම දැන්වීමක්ම පළ කිරීමට පෙර අපගේ කණ්ඩායම විසින් පරීක්ෂා කෙරේ. විකුණුම්කරුවන් දුරකථනයෙන් හෝ WhatsApp මගින් සෘජුවම අමතන්න.`;
}

export function breadcrumbJsonLd(base: string, items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: base + it.url })),
  };
}

export function flat(sp: Record<string, string | string[] | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val) out[k] = val;
  }
  return out;
}

/** Public origin of the website (for share links and Open Graph URLs). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
/** Public origin of the API as browsers and link-preview bots reach it (never the internal Docker address). */
export const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
/** Size of the Open Graph images (API share.jpg and /og-default.jpg). */
export const OG_SIZE = { width: 1200, height: 630 } as const;
export const DEFAULT_OG_IMAGE = { url: "/og-default.jpg", ...OG_SIZE };
