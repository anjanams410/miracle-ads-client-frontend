import Link from "next/link";
import { HeroSearch } from "@/components/hero-search";
import { Briefcase, Car, Check, ChevronRight, HomeIcon, MapPin, Shield } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { api, getCategories, getCounts, getDistricts, type Page } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { landingUrl } from "@/lib/seo";
import { getDict } from "@/lib/server";

const ICONS: Record<string, (p: React.SVGProps<SVGSVGElement>) => React.ReactElement> = {
  jobs: Briefcase, vehicles: Car, property: HomeIcon,
};

export default async function Home() {
  const { lang, t } = await getDict();
  const [categories, districts, counts, latest] = await Promise.all([
    getCategories(), getDistricts(), getCounts(),
    api<Page>("/listings?page=1", { next: { revalidate: 60 } }),
  ]);

  return (
    <div className="space-y-10">
      <section className="relative -mx-4 overflow-hidden bg-gradient-to-br from-[#1a2754] via-[#203064] to-[#4660aa] px-4 py-12 text-center text-white sm:mx-0 sm:rounded-2xl sm:py-16">
        {/* soft decorative shapes echoing the logo's peaks */}
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-10 h-80 w-80 rounded-full bg-white/5" />
        <div className="relative">
          <h1 className="text-balance text-2xl font-bold sm:text-4xl">{t.siteTagline}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/80 sm:text-base">{t.heroSub}</p>
          <HeroSearch />
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-white/85 sm:text-sm">
            <li className="flex items-center gap-1.5"><Shield className="text-base" />{t.trustVerified}</li>
            <li className="flex items-center gap-1.5"><MapPin className="text-base" />{t.trustLocal}</li>
            <li className="flex items-center gap-1.5"><Check className="text-base" />{t.trustFree}</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="browse">
        <h2 id="browse" className="mb-4 text-xl font-bold">{t.browse}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((c) => {
            const Icon = ICONS[c.slug] ?? Briefcase;
            return (
              <div key={c.slug} className="card p-5 transition hover:shadow-md">
                <Link href={landingUrl(c.slug)} className="group flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-2xl text-brand dark:text-link">
                    <Icon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold group-hover:text-link">{pick(c.label, lang)}</span>
                    <span className="text-sm text-faint">{(counts[c.slug]?.total ?? 0).toLocaleString()} {t.ads}</span>
                  </span>
                  <ChevronRight className="text-xl text-faint transition group-hover:translate-x-0.5 group-hover:text-link" />
                </Link>
                <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-line pt-4 text-sm">
                  {c.subcategories.map((s) => (
                    <li key={s.slug} className="truncate">
                      <Link href={landingUrl(c.slug, s.slug)} className="text-ink hover:text-link">
                        {pick(s.label, lang)}
                      </Link>
                      <span className="text-faint"> ({counts[c.slug]?.subcategories[s.slug] ?? 0})</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="latest">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="latest" className="text-xl font-bold">{t.latestAds}</h2>
          <Link href="/ads" className="flex items-center gap-0.5 text-sm font-medium text-link hover:underline">
            {t.viewAll} <ChevronRight />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {latest.items.slice(0, 12).map((ad) => (
            <ListingCard key={ad.id} ad={ad} categories={categories} districts={districts} lang={lang} t={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
