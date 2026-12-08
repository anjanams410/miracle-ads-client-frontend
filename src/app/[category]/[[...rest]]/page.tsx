import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SearchResults } from "@/components/search-results";
import { api, getCategories, getDistricts, type Page } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { breadcrumbJsonLd, flat, landingIntro, landingTitle, landingUrl, parseLanding, type Landing } from "@/lib/seo";
import { getDict } from "@/lib/server";

type Params = Promise<{ category: string; rest?: string[] }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
type Count = { category: string; subcategory: string; district: string; count: number };

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const getLandingCounts = () => api<Count[]>("/meta/landing-counts", { next: { revalidate: 300 } });

async function resolve(params: Params): Promise<Landing> {
  const { category, rest } = await params;
  const [categories, districts] = await Promise.all([getCategories(), getDistricts()]);
  const landing = parseLanding(categories, districts, category, rest);
  if (!landing) notFound();
  return landing;
}

function apiParams(l: Landing, sp: Record<string, string>) {
  return { ...sp, category: l.category.slug, ...(l.sub && { subcategory: l.sub.slug }), ...(l.district && { district: l.district.slug }) };
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const l = await resolve(params);
  const sp = flat(await searchParams);
  const counts = await getLandingCounts();
  const total = counts.filter((c) => c.category === l.category.slug && (!l.sub || c.subcategory === l.sub.slug)
    && (!l.district || c.district === l.district.slug)).reduce((a, c) => a + c.count, 0);
  const url = landingUrl(l.category.slug, l.sub?.slug, l.district?.slug);
  const filtered = Object.keys(sp).some((k) => k !== "page");
  const page = Number(sp.page || 1);
  return {
    title: `${landingTitle(l, "en")} | ${landingTitle(l, "si")}`,
    description: landingIntro(l, total, "en"),
    alternates: { canonical: page > 1 && !filtered ? `${url}?page=${page}` : url },
    // empty pages and filtered variants should not compete with the main landing page in Google
    robots: { index: total > 0 && !filtered, follow: true },
    openGraph: { title: landingTitle(l, "en"), description: landingIntro(l, total, "en"), url },
  };
}

export default async function LandingPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const l = await resolve(params);
  const sp = flat(await searchParams);
  const { lang, t } = await getDict();
  const p = apiParams(l, sp);
  const [categories, districts, result, counts] = await Promise.all([
    getCategories(), getDistricts(), api<Page>(`/listings?${new URLSearchParams(p)}`, { cache: "no-store" }), getLandingCounts(),
  ]);
  const base = landingUrl(l.category.slug, l.sub?.slug, l.district?.slug);
  const extra = Object.fromEntries(Object.entries(sp).filter(([k]) => k !== "page"));

  // internal links: sub-categories here, and districts that have ads
  const inCat = counts.filter((c) => c.category === l.category.slug);
  const subLinks = l.sub ? [] : l.category.subcategories.map((s) => ({
    s, n: inCat.filter((c) => c.subcategory === s.slug && (!l.district || c.district === l.district.slug)).reduce((a, c) => a + c.count, 0),
  })).filter((x) => x.n > 0);
  const distLinks = l.district ? [] : districts.map((d) => ({
    d, n: inCat.filter((c) => c.district === d.slug && (!l.sub || c.subcategory === l.sub.slug)).reduce((a, c) => a + c.count, 0),
  })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);

  const crumbs = [
    { name: "Home", url: "/" },
    { name: l.category.label.en, url: landingUrl(l.category.slug) },
    ...(l.sub ? [{ name: l.sub.label.en, url: landingUrl(l.category.slug, l.sub.slug) }] : []),
    ...(l.district ? [{ name: l.district.label.en, url: base }] : []),
  ];

  return (
    <>
      <script type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(SITE, crumbs)).replace(/</g, "\\u003c") }} />
      <nav className="mb-3 text-xs text-faint">
        <Link href="/" className="hover:underline">Home</Link>
        {" › "}<Link href={landingUrl(l.category.slug)} className="hover:underline">{pick(l.category.label, lang)}</Link>
        {l.sub && <>{" › "}<Link href={landingUrl(l.category.slug, l.sub.slug)} className="hover:underline">{pick(l.sub.label, lang)}</Link></>}
        {l.district && <>{" › "}{pick(l.district.label, lang)}</>}
      </nav>
      <SearchResults params={p} result={result} categories={categories} districts={districts} lang={lang} t={t}
                     heading={landingTitle(l, lang)} intro={landingIntro(l, result.total, lang)}
                     pageHref={(n) => `${base}?${new URLSearchParams({ ...extra, page: String(n) })}`}>
        {(subLinks.length > 0 || distLinks.length > 0) && (
          <div className="mt-8 space-y-4 rounded-lg border border-line bg-surface p-4 text-sm">
            {subLinks.length > 0 && (
              <div>
                <h2 className="mb-2 font-semibold">{t.browse}</h2>
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {subLinks.map(({ s, n }) => (
                    <li key={s.slug}><Link className="text-brand hover:underline" href={landingUrl(l.category.slug, s.slug, l.district?.slug)}>
                      {pick(s.label, lang)}</Link> <span className="text-faint">({n})</span></li>
                  ))}
                </ul>
              </div>
            )}
            {distLinks.length > 0 && (
              <div>
                <h2 className="mb-2 font-semibold">{t.location}</h2>
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {distLinks.map(({ d, n }) => (
                    <li key={d.slug}><Link className="text-brand hover:underline" href={landingUrl(l.category.slug, l.sub?.slug, d.slug)}>
                      {pick(d.label, lang)}</Link> <span className="text-faint">({n})</span></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </SearchResults>
    </>
  );
}
