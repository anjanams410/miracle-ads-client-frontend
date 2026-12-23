import Link from "next/link";
import type { Category, District, ListingCard as Card } from "@/lib/api";
import { cityName } from "@/lib/cities";
import { adUrl, cardSummary, districtName, formatPriceRange, subName, timeAgo } from "@/lib/format";
import type { Dict, Lang } from "@/lib/i18n";
import { Briefcase, Car, Clock, HomeIcon, MapPin } from "./icons";
import { SaveButton } from "./save-button";
import { catStyle } from "@/lib/category-style";

const PLACEHOLDER = { jobs: Briefcase, vehicles: Car, property: HomeIcon } as const;

/** One ad row. The heart sits beside the link (not inside it): a button nested in <a> is invalid HTML. */
export function ListingCard({ ad, categories, districts, lang, t, badge }: {
  ad: Card; categories: Category[]; districts: District[]; lang: Lang; t: Dict; badge?: React.ReactNode;
}) {
  const summary = cardSummary(categories, ad, lang);
  const Icon = PLACEHOLDER[ad.category as keyof typeof PLACEHOLDER] ?? HomeIcon;
  const city = cityName(ad.district, ad.city, lang);
  const cs = catStyle(ad.category);
  return (
    <div className="relative min-w-0">
    <Link
      href={adUrl(ad)}
      className={`group flex h-full min-w-0 gap-3 rounded-xl border bg-surface p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-2/40 hover:shadow-md ${
        ad.is_top ? "border-accent ring-1 ring-accent" : "border-line"
      }`}
    >
      <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-28 sm:w-36">
        {ad.thumb_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.thumb_url} alt="" className="h-full w-full object-cover transition group-hover:scale-[1.03]" loading="lazy" />
        ) : (
          <div className={`flex h-full items-center justify-center text-3xl ${cs.soft} ${cs.text}`}>
            <Icon className="opacity-70" />
          </div>
        )}
        {badge}
        {ad.is_top && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold text-[#141c33]">{t.topAd}</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <h3 className="line-clamp-2 pr-9 font-semibold leading-snug text-ink group-hover:text-link">{ad.title}</h3>
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-faint">
          <MapPin className="shrink-0" />
          <span className="truncate">
            {districtName(districts, ad.district, lang)}{city ? `, ${city}` : ""} · {subName(categories, ad.category, ad.subcategory, lang)}
          </span>
        </p>
        {summary && <p className="mt-0.5 truncate text-xs text-faint">{summary}</p>}
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1">
          <span className="font-bold text-price">{formatPriceRange(ad.price, ad.attributes)}</span>
          <span className="flex items-center gap-1 text-[11px] text-faint"><Clock />{timeAgo(ad.published_at ?? ad.created_at, lang)}</span>
        </div>
      </div>
    </Link>
    <SaveButton id={ad.id} className="absolute right-2 top-2 h-8 w-8 text-base" />
    </div>
  );
}
