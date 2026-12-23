import type { Metadata } from "next";
import Link from "next/link";
import { HomeFilterBar } from "@/components/home-filter-bar";
import { HeroShowcase, NoResultsArt } from "@/components/illustrations";
import { HeroSearch } from "@/components/hero-search";
import { Briefcase, Car, Chat, ChevronLeft, ChevronRight, HomeIcon, List, MapPin, Plus, SearchIcon } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { api, getCategories, getCounts, getDistricts, type Page } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { flat, landingUrl } from "@/lib/seo";
import { getDict } from "@/lib/server";
import { catStyle } from "@/lib/category-style";

type IconT = (p: React.SVGProps<SVGSVGElement>) => React.ReactElement;
const ICONS: Record<string, IconT> = { jobs: Briefcase, vehicles: Car, property: HomeIcon };


const POPULAR_DISTRICTS = ["colombo", "gampaha", "kandy", "kurunegala", "galle", "kalutara", "matara", "ratnapura"];
const QUICK_SUBS_PER_CATEGORY = 2;
/** Only these query keys filter the home page; anything else is ignored. */
const HOME_FILTERS = ["category", "subcategory", "district", "sort", "page"] as const;

type SP = Promise<Record<string, string | string[] | undefined>>;

function homeParams(raw: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of HOME_FILTERS) if (raw[k]) out[k] = raw[k];
  // the API rejects bad values (422), which would turn a mistyped link into an error page
  if (out.page && !/^[1-9]\d{0,3}$/.test(out.page)) delete out.page;
  if (out.sort && !["newest", "price_asc", "price_desc"].includes(out.sort)) delete out.sort;
  return out;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  // filtered home views are endless combinations: keep only the plain home page in Google
  const filtered = Object.keys(homeParams(flat(await searchParams))).length > 0;
  return filtered ? { robots: { index: false, follow: true }, alternates: { canonical: "/" } } : {};
}

export default async function Home({ searchParams }: { searchParams: SP }) {
  const { lang, t } = await getDict();
  const params = homeParams(flat(await searchParams));
  const query = new URLSearchParams(params).toString();
  const [categories, districts, counts, result] = await Promise.all([
    getCategories(), getDistricts(), getCounts(),
    query ? api<Page>(`/listings?${query}`, { cache: "no-store" })
          : api<Page>("/listings?page=1", { next: { revalidate: 60 } }),
  ]);
  const filtered = query.length > 0;
  const total = Object.values(counts).reduce((n, c) => n + c.total, 0);
  const pages = Math.max(1, Math.ceil(result.total / result.page_size));
  const from = result.total ? (result.page - 1) * result.page_size + 1 : 0;
  const to = Math.min(result.total, result.page * result.page_size);
  const homeHref = (next: Record<string, string | undefined>) => {
    const merged: Record<string, string> = {};
    for (const [k, v] of Object.entries({ ...params, page: undefined, ...next })) if (v) merged[k] = v;
    const qs = new URLSearchParams(merged).toString();
    return qs ? `/?${qs}#browse` : "/#browse";
  };
  const activeCat = categories.find((c) => c.slug === params.category);
  const pager = "inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 font-medium shadow-sm hover:border-brand-2 hover:text-link";

  // the busiest subcategories of each category make the "popular searches" chips
  const quick = categories.flatMap((c) =>
    [...c.subcategories]
      .sort((a, b) => (counts[c.slug]?.subcategories[b.slug] ?? 0) - (counts[c.slug]?.subcategories[a.slug] ?? 0))
      .slice(0, QUICK_SUBS_PER_CATEGORY)
      .map((s) => ({ href: landingUrl(c.slug, s.slug), label: pick(s.label, lang), Icon: ICONS[c.slug] ?? Briefcase })),
  );
  const popular = POPULAR_DISTRICTS.map((slug) => districts.find((d) => d.slug === slug)).filter((d) => d !== undefined);
  const steps: { Icon: IconT; title: string; text: string }[] = [
    { Icon: SearchIcon, title: t.how1Title, text: t.how1Text },
    { Icon: Chat, title: t.how2Title, text: t.how2Text },
    { Icon: Plus, title: t.how3Title, text: t.how3Text },
  ];

  return (
    <div className="space-y-10">
      {/* hero: light panel so it reads apart from the navy header */}
      {/* hero: headline + search on the left, one showcase on the right; nothing else */}
      <section className="hero-pattern relative -mx-4 overflow-hidden px-4 py-8 text-white sm:mx-0 sm:rounded-2xl sm:px-10 sm:py-10">
        <div className="relative flex items-center gap-10">
          <div className="min-w-0 flex-1">
            <h1 className="max-w-xl text-balance text-2xl font-bold leading-tight tracking-tight sm:text-[2rem]">{t.siteTagline}</h1>
            <HeroSearch />
            {quick.length > 0 && (
              <p className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-white/90">
                <span className="mr-1 font-semibold">{t.homeQuick}:</span>
                {quick.map(({ href, label }, i) => (
                  <span key={href} className="inline-flex items-center">
                    {i > 0 && <span aria-hidden className="mx-1.5 text-white/40">·</span>}
                    <Link href={href} className="text-white underline-offset-4 hover:underline">{label}</Link>
                  </span>
                ))}
              </p>
            )}
          </div>
          <HeroShowcase />
        </div>
      </section>

      <section id="browse" aria-labelledby="browse-title" className="scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="browse-title" className="text-xl font-bold sm:text-2xl">{filtered ? t.browseAll : t.latestAds}</h2>
            <p className="mt-0.5 text-sm text-faint">{t.latestSub}</p>
          </div>
          <HomeFilterBar categories={categories} districts={districts} params={params} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          {/* category list: a sidebar on desktop, a scrolling chip row on phones */}
          <nav aria-label={t.allCategories} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="card hidden p-3 lg:block">
              <p className="px-2 pb-2 pt-1 text-sm font-bold">{t.allCategories}</p>
              <ul className="space-y-0.5 text-sm">
                <li>
                  <Link href={homeHref({ category: undefined, subcategory: undefined })}
                        className={`flex items-center gap-2.5 rounded-lg px-2 py-2 transition ${!activeCat ? "bg-brand-soft font-semibold text-brand dark:text-link" : "text-ink hover:bg-muted"}`}>
                    <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand dark:text-link"><List /></span><span className="flex-1">{t.allCategories}</span>
                    <span className="text-xs text-faint">{total.toLocaleString()}</span>
                  </Link>
                </li>
                {categories.map((c) => {
                  const Icon = ICONS[c.slug] ?? Briefcase;
                  const on = activeCat?.slug === c.slug;
                  return (
                    <li key={c.slug}>
                      <Link href={homeHref({ category: c.slug, subcategory: undefined })} aria-current={on && !params.subcategory ? "true" : undefined}
                            className={`flex items-center gap-2.5 rounded-lg px-2 py-2 transition ${on ? "bg-brand-soft font-semibold text-brand dark:text-link" : "text-ink hover:bg-muted"}`}>
                        <span aria-hidden className={`flex h-7 w-7 items-center justify-center rounded-lg ${catStyle(c.slug).soft} ${catStyle(c.slug).text}`}><Icon /></span><span className="flex-1">{pick(c.label, lang)}</span>
                        <span className="text-xs text-faint">{(counts[c.slug]?.total ?? 0).toLocaleString()}</span>
                      </Link>
                      {on && (
                        <ul className="mb-1 ml-5 mt-0.5 space-y-0.5 border-l border-line pl-2">
                          {c.subcategories.map((sc) => {
                            const subOn = params.subcategory === sc.slug;
                            return (
                              <li key={sc.slug}>
                                <Link href={homeHref({ category: c.slug, subcategory: sc.slug })} aria-current={subOn ? "true" : undefined}
                                      className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 transition ${subOn ? "font-semibold text-link" : "text-faint hover:bg-muted hover:text-ink"}`}>
                                  <span className="truncate">{pick(sc.label, lang)}</span>
                                  <span className="text-[11px]">{counts[c.slug]?.subcategories[sc.slug] ?? 0}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
              {[{ slug: "", label: t.allCategories, n: total }, ...categories.map((c) => ({ slug: c.slug, label: pick(c.label, lang), n: counts[c.slug]?.total ?? 0 }))].map((c) => {
                const on = (activeCat?.slug ?? "") === c.slug;
                const Icon = ICONS[c.slug] ?? List;
                return (
                  <li key={c.slug || "all"} className="shrink-0">
                    <Link href={homeHref({ category: c.slug || undefined, subcategory: undefined })}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium ${on ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink"}`}>
                      <Icon className={on ? "" : catStyle(c.slug).text} />{c.label}<span className={on ? "text-white/75" : "text-faint"}>{c.n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="min-w-0">
            <p className={`mb-3 text-sm text-faint ${result.total ? "" : "invisible"}`}>
              {t.showing.replace("{from}", String(from)).replace("{to}", String(to)).replace("{total}", result.total.toLocaleString())}
            </p>
            {result.items.length === 0 ? (
              <div className="card flex flex-col items-center gap-2 p-10 text-center text-faint">
                <NoResultsArt />
                <p>{t.noResults}</p>
                <Link href="/#browse" className="btn-secondary mt-2">{t.clearFilters}</Link>
              </div>
            ) : (
              <div className="grid gap-3 xl:grid-cols-2">
                {result.items.map((ad) => (
                  <ListingCard key={ad.id} ad={ad} categories={categories} districts={districts} lang={lang} t={t} />
                ))}
              </div>
            )}
            {pages > 1 && (
              <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
                {result.page > 1 && <Link className={pager} href={homeHref({ page: String(result.page - 1) })} scroll={false}><ChevronLeft />{t.prev}</Link>}
                <span className="text-faint">{result.page} / {pages}</span>
                {result.page < pages && <Link className={pager} href={homeHref({ page: String(result.page + 1) })} scroll={false}>{t.next}<ChevronRight /></Link>}
              </nav>
            )}
          </div>
        </div>
      </section>

      {popular.length > 0 && (
        <section aria-labelledby="districts">
          <h2 id="districts" className="mb-4 text-xl font-bold sm:text-2xl">{t.homeDistricts}</h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {popular.map((d) => (
              <li key={d.slug}>
                <Link href={homeHref({ district: d.slug })} scroll={false}
                      className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-3 text-sm font-medium shadow-sm transition hover:border-brand-2/50 hover:text-link">
                  <MapPin className="shrink-0 text-cat-vehicles" /><span className="truncate">{pick(d.label, lang)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="how" className="card p-6 sm:p-8">
        <h2 id="how" className="text-center text-xl font-bold sm:text-2xl">{t.howTitle}</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-3">
          {steps.map(({ Icon, title, text }, i) => (
            <li key={title} className="flex flex-col items-center text-center">
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-2xl text-brand dark:text-link">
                <Icon />
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white ring-2 ring-surface">{i + 1}</span>
              </span>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 max-w-xs text-sm text-faint">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
