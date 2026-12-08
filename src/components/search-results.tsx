import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { SearchFilters } from "@/components/search-filters";
import type { Category, District, Page } from "@/lib/api";
import type { Dict, Lang } from "@/lib/i18n";

/** Shared results layout for /ads (free search) and SEO landing pages. */
export function SearchResults({ params, result, categories, districts, lang, t, heading, intro, pageHref, children }: {
  params: Record<string, string>;
  result: Page;
  categories: Category[];
  districts: District[];
  lang: Lang;
  t: Dict;
  heading: string;
  intro?: string;
  pageHref: (n: number) => string;
  children?: React.ReactNode;
}) {
  const key = new URLSearchParams(params).toString();
  const pages = Math.max(1, Math.ceil(result.total / result.page_size));
  const page = result.page;
  return (
    <div className="grid gap-5 md:grid-cols-[260px_1fr]">
      <aside>
        <details className="md:hidden">
          <summary className="mb-2 cursor-pointer rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold">
            {t.filters}
          </summary>
          <SearchFilters key={key} categories={categories} districts={districts} params={params} />
        </details>
        <div className="hidden md:block">
          <SearchFilters key={key} categories={categories} districts={districts} params={params} />
        </div>
      </aside>
      <section>
        <h1 className="text-lg font-semibold">{heading}</h1>
        {intro ? <p className="mb-3 text-sm text-faint">{intro}</p>
          : <p className="mb-3 text-sm text-faint">{result.total.toLocaleString()} {t.results}</p>}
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
            {page > 1 && <Link className="rounded border border-line bg-surface px-3 py-1.5" href={pageHref(page - 1)}>← {t.prev}</Link>}
            <span className="text-faint">{page} / {pages}</span>
            {page < pages && <Link className="rounded border border-line bg-surface px-3 py-1.5" href={pageHref(page + 1)}>{t.next} →</Link>}
          </nav>
        )}
        {children}
      </section>
    </div>
  );
}
