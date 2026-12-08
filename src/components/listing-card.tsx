import Link from "next/link";
import type { Category, District, ListingCard as Card } from "@/lib/api";
import { adUrl, cardSummary, districtName, formatPrice, subName, timeAgo } from "@/lib/format";
import type { Dict, Lang } from "@/lib/i18n";

export function ListingCard({ ad, categories, districts, lang, t }: {
  ad: Card; categories: Category[]; districts: District[]; lang: Lang; t: Dict;
}) {
  const summary = cardSummary(categories, ad, lang);
  return (
    <Link
      href={adUrl(ad)}
      className={`flex gap-3 rounded-lg border bg-surface p-2.5 transition hover:shadow-md ${
        ad.is_top ? "border-accent ring-1 ring-accent" : "border-line"
      }`}
    >
      <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-md bg-muted sm:h-28 sm:w-36">
        {ad.thumb_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.thumb_url} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-3xl text-faint">
            {ad.category === "jobs" ? "💼" : ad.category === "vehicles" ? "🚗" : "🏠"}
          </div>
        )}
        {ad.is_top && (
          <span className="absolute left-1 top-1 rounded bg-accent px-1.5 text-[10px] font-bold text-ink">{t.topAd}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-semibold leading-snug text-ink">{ad.title}</h3>
        <p className="mt-0.5 truncate text-xs text-faint">
          {districtName(districts, ad.district, lang)}
          {ad.city ? `, ${ad.city}` : ""} · {subName(categories, ad.category, ad.subcategory, lang)}
        </p>
        {summary && <p className="mt-0.5 truncate text-xs text-faint">{summary}</p>}
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="font-bold text-brand">{formatPrice(ad.price)}</span>
          <span className="text-[11px] text-faint">{timeAgo(ad.published_at ?? ad.created_at, lang)}</span>
        </div>
      </div>
    </Link>
  );
}
