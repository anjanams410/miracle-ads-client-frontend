import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { SearchFilters } from "@/components/search-filters";
import { api, getCategories, getDistricts, type Page } from "@/lib/api";
import { districtName } from "@/lib/format";
import { pick } from "@/lib/i18n";
import { getDict } from "@/lib/server";

type SP = Promise<Record<string, string | string[] | undefined>>;

function flat(sp: Record<string, string | string[] | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val) out[k] = val;
  }
  return out;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const p = flat(await searchParams);
  const [categories, districts] = await Promise.all([getCategories(), getDistricts()]);
  const cat = categories.find((c) => c.slug === p.category);
  const sub = cat?.subcategories.find((s) => s.slug === p.subcategory);
  const where = p.district ? districtName(districts, p.district, "en") : "Sri Lanka";
  const what = sub?.label.en || cat?.label.en || "Ads";
  return { title: `${what} in ${where}`, description: `Latest ${what.toLowerCase()} ads in ${where}.` };
}

export default async function AdsPage({ searchParams }: { searchParams: SP }) {
  const p = flat(await searchParams);
  const { lang, t } = await getDict();
  const qs = new URLSearchParams(p).toString();
  const [categories, districts, result] = await Promise.all([
    getCategories(), getDistricts(), api<Page>(`/listings?${qs}`, { cache: "no-store" }),
  ]);
  const page = result.page;
  const pages = Math.max(1, Math.ceil(result.total / result.page_size));
  const cat = categories.find((c) => c.slug === p.category);
  const sub = cat?.subcategories.find((s) => s.slug === p.subcategory);
  const heading = [pick(sub?.label || cat?.label, lang) || t.allCategories,
    p.district ? districtName(districts, p.district, lang) : t.allSriLanka].join(" · ");

  const pageLink = (n: number) => {
    const q = new URLSearchParams(p);
    q.set("page", String(n));
    return `/ads?${q.toString()}`;
  };

  return (
    <div className="grid gap-5 md:grid-cols-[260px_1fr]">
      <aside>
        <details className="md:hidden" open={false}>
          <summary className="mb-2 cursor-pointer rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold">
            {t.filters}
          </summary>
          <SearchFilters key={qs} categories={categories} districts={districts} params={p} />
        </details>
        <div className="hidden md:block">
          <SearchFilters key={qs} categories={categories} districts={districts} params={p} />
        </div>
      </aside>
      <section>
        <h1 className="text-lg font-semibold">{heading}</h1>
        <p className="mb-3 text-sm text-faint">{result.total.toLocaleString()} {t.results}</p>
        {result.items.length === 0 ? (
          <p className="rounded-lg border border-line bg-surface p-6 text-center text-faint">{t.noResults}</p>
        ) : (
          <div className="grid gap-3">
            {result.items.map((ad) => (
              <ListingCard key={ad.id} ad={ad} categories={categories} districts={districts} lang={lang} t={t} />
            ))}
          </div>
        )}
        {pages > 1 && (
          <nav className="mt-5 flex items-center justify-center gap-3 text-sm">
            {page > 1 && <Link className="rounded border border-line bg-surface px-3 py-1.5" href={pageLink(page - 1)}>← {t.prev}</Link>}
            <span className="text-faint">{page} / {pages}</span>
            {page < pages && <Link className="rounded border border-line bg-surface px-3 py-1.5" href={pageLink(page + 1)}>{t.next} →</Link>}
          </nav>
        )}
      </section>
    </div>
  );
}
