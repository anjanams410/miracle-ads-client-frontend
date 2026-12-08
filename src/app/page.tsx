import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { api, getCategories, getCounts, getDistricts, type Page } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { landingUrl } from "@/lib/seo";
import { getDict } from "@/lib/server";


const ICONS: Record<string, string> = { jobs: "💼", vehicles: "🚗", property: "🏠" };

export default async function Home() {
  const { lang, t } = await getDict();
  const [categories, districts, counts, latest] = await Promise.all([
    getCategories(), getDistricts(), getCounts(),
    api<Page>("/listings?page=1", { next: { revalidate: 60 } }),
  ]);

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-brand px-4 py-8 text-center text-white sm:py-10">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.siteTagline}</h1>
        <form action="/ads" className="mx-auto mt-5 flex max-w-xl gap-2">
          <input name="q" placeholder={t.searchPlaceholder}
                 className="min-w-0 flex-1 rounded-md bg-white px-3 py-2.5 text-ink outline-none" />
          <button className="rounded-md bg-accent px-4 font-semibold text-ink">{t.search}</button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">{t.browse}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {categories.map((c) => (
            <div key={c.slug} className="rounded-lg border border-line bg-surface p-4">
              <Link href={landingUrl(c.slug)} className="flex items-center gap-2 text-lg font-semibold">
                <span className="text-2xl">{ICONS[c.slug]}</span>
                {pick(c.label, lang)}
                <span className="ml-auto text-sm font-normal text-faint">
                  {counts[c.slug]?.total ?? 0} {t.ads}
                </span>
              </Link>
              <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                {c.subcategories.map((s) => (
                  <li key={s.slug} className="truncate">
                    <Link href={landingUrl(c.slug, s.slug)} className="text-brand hover:underline">
                      {pick(s.label, lang)}
                    </Link>
                    <span className="text-faint"> ({counts[c.slug]?.subcategories[s.slug] ?? 0})</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">{t.latestAds}</h2>
          <Link href="/ads" className="text-sm text-brand hover:underline">{t.viewAll} →</Link>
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
