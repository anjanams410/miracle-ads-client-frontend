import Link from "next/link";
import { Fragment } from "react";
import { ChevronLeft, ChevronRight, HomeIcon } from "@/components/icons";
import { NoResultsArt } from "@/components/illustrations";
import { ListingCard } from "@/components/listing-card";
import { BannerSlot } from "@/components/banner-slot";
import { SearchFilters } from "@/components/search-filters";
import type { Category, District, Page } from "@/lib/api";
import type { Dict, Lang } from "@/lib/i18n";

/** The in-feed banner goes after this many ads, or after the last one on a shorter page
 * (backend banners.SLOTS "search_infeed"). */
const INFEED_AFTER = 6;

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
  const pager = "inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 font-medium shadow-sm hover:border-brand-2 hover:text-link";
  return (
    <div className="space-y-3">
    {/* always a way straight back to the home page, whatever the browser history is */}
    <Link href="/" className="inline-flex items-center gap-1 rounded-full py-1 pl-1.5 pr-3 text-sm font-medium text-faint transition hover:bg-brand-soft hover:text-link">
      <ChevronLeft className="text-lg" /><HomeIcon />{t.home}
    </Link>
    <div className="grid gap-6 md:grid-cols-[280px_1fr]">
      <aside>
        <details className="group md:hidden">
          <summary className="card mb-2 flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">
            {t.filters}
            <ChevronRight className="transition group-open:rotate-90" />
          </summary>
          <SearchFilters key={key} categories={categories} districts={districts} params={params} />
        </details>
        <div className="sticky top-20 hidden md:block">
          <SearchFilters key={key} categories={categories} districts={districts} params={params} />
        </div>
      </aside>
      <section>
        <h1 className="text-xl font-bold">{heading}</h1>
        {intro ? <p className="mb-4 mt-1 text-sm text-faint">{intro}</p>
          : <p className="mb-4 mt-1 text-sm text-faint">{result.total.toLocaleString()} {t.results}</p>}
        <BannerSlot slot="search_top" category={params.category} subcategory={params.subcategory} lang={lang} t={t} className="mb-4" />
        {result.items.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 p-10 text-center text-faint">
            <NoResultsArt />
            <p>{t.noResults}</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {result.items.map((ad, i) => (
              <Fragment key={ad.id}>
                <ListingCard ad={ad} categories={categories} districts={districts} lang={lang} t={t} />
                {i === Math.min(INFEED_AFTER, result.items.length) - 1 && (
                  <BannerSlot slot="search_infeed" category={params.category} subcategory={params.subcategory} lang={lang} t={t} />
                )}
              </Fragment>
            ))}
          </div>
        )}
        {pages > 1 && (
          <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
            {page > 1 && <Link className={pager} href={pageHref(page - 1)}><ChevronLeft />{t.prev}</Link>}
            <span className="text-faint">{page} / {pages}</span>
            {page < pages && <Link className={pager} href={pageHref(page + 1)}>{t.next}<ChevronRight /></Link>}
          </nav>
        )}
        {children}
      </section>
    </div>
    </div>
  );
}
