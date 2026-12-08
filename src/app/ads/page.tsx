import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { SearchResults } from "@/components/search-results";
import { api, getCategories, getDistricts, type Page } from "@/lib/api";
import { districtName } from "@/lib/format";
import { pick } from "@/lib/i18n";
import { cleanUrlFor, flat } from "@/lib/seo";
import { getDict } from "@/lib/server";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  // Free-text / filtered searches are endless combinations: keep them out of Google, follow the links.
  return { title: "Search", robots: { index: false, follow: true } };
}

export default async function AdsPage({ searchParams }: { searchParams: SP }) {
  const p = flat(await searchParams);
  // a plain category/sub/district search has a proper landing page: send people (and Google) there
  const clean = cleanUrlFor(p);
  if (clean) permanentRedirect(p.page ? `${clean}?page=${p.page}` : clean);

  const { lang, t } = await getDict();
  const [categories, districts, result] = await Promise.all([
    getCategories(), getDistricts(), api<Page>(`/listings?${new URLSearchParams(p)}`, { cache: "no-store" }),
  ]);
  const cat = categories.find((c) => c.slug === p.category);
  const sub = cat?.subcategories.find((s) => s.slug === p.subcategory);
  const heading = [p.q ? `“${p.q}”` : null, pick(sub?.label || cat?.label, lang) || t.allCategories,
    p.district ? districtName(districts, p.district, lang) : t.allSriLanka].filter(Boolean).join(" · ");

  return (
    <SearchResults params={p} result={result} categories={categories} districts={districts} lang={lang} t={t}
                   heading={heading}
                   pageHref={(n) => `/ads?${new URLSearchParams({ ...p, page: String(n) })}`} />
  );
}
