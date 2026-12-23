import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BannerSlot } from "@/components/banner-slot";
import { ChevronLeft, ChevronRight, Clock, List, User } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { BackButton } from "@/components/ui";
import { api, ApiError, getCategories, getDistricts, type SellerProfile } from "@/lib/api";
import { getDict } from "@/lib/server";

type Params = Promise<{ id: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

const MAX_PAGE = 500; // mirrors the API's page limit

function pageOf(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n >= 1 && n <= MAX_PAGE ? n : 1;
}

const load = cache(async (id: string, page: number): Promise<SellerProfile | null> => {
  if (!/^\d{1,9}$/.test(id)) return null;
  try {
    return await api<SellerProfile>(`/sellers/${id}?page=${page}`, { cache: "no-store" });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
});

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const s = await load((await params).id, pageOf((await searchParams).page));
  // a person's name: keep seller pages out of search engines (PDPA), but let crawlers follow to the ads
  return { title: s ? s.name : "Seller not found", robots: { index: false, follow: true } };
}

export default async function SellerPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { id } = await params;
  const page = pageOf((await searchParams).page);
  const seller = await load(id, page);
  if (!seller) notFound();

  const { lang, t } = await getDict();
  const [categories, districts] = await Promise.all([getCategories(), getDistricts()]);
  const { listings } = seller;
  const pages = Math.max(1, Math.ceil(listings.total / listings.page_size));
  const href = (n: number) => (n === 1 ? `/seller/${seller.id}` : `/seller/${seller.id}?page=${n}`);
  const pager = "inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 font-medium shadow-sm hover:border-brand-2 hover:text-link";

  return (
    <div className="space-y-5">
      <BackButton fallback="/" />
      <section className="card overflow-hidden">
        <div className="h-16 bg-gradient-to-r from-chrome-dark via-chrome to-[#1f6fb3]" />
        <div className="px-5 pb-5">
          <span aria-hidden className="-mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-surface bg-brand-soft text-3xl text-brand shadow-sm dark:text-link">
            <User />
          </span>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-faint">{t.sellerProfile}</p>
              <h1 className="break-words text-2xl font-bold">{seller.name}</h1>
            </div>
            <ul className="flex flex-wrap gap-2 text-sm">
              <li className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
                <Clock className="text-faint" />{t.memberSince} {new Date(seller.member_since).getFullYear()}
              </li>
              <li className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
                <List className="text-faint" /><b>{seller.live_ads.toLocaleString()}</b> {t.liveAdsCount}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <BannerSlot slot="seller_top" lang={lang} t={t} />

      <section aria-labelledby="seller-ads">
        <h2 id="seller-ads" className="text-xl font-bold">{t.sellerAds}</h2>
        <p className="mb-3 text-sm text-faint">{t.sellerHelp}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {listings.items.map((ad) => <ListingCard key={ad.id} ad={ad} categories={categories} districts={districts} lang={lang} t={t} />)}
        </div>
        {pages > 1 && (
          <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
            {page > 1 && <Link className={pager} href={href(page - 1)}><ChevronLeft />{t.prev}</Link>}
            <span className="text-faint">{page} / {pages}</span>
            {page < pages && <Link className={pager} href={href(page + 1)}>{t.next}<ChevronRight /></Link>}
          </nav>
        )}
      </section>
    </div>
  );
}
