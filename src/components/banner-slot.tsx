import { getBanner, type BannerSlotName } from "@/lib/api";
import type { Dict, Lang } from "@/lib/i18n";
import { PUBLIC_API_URL } from "@/lib/seo";
import { BannerSeen } from "./banner-seen";

/** Banner sizes from the API (backend/app/banners.py SIZES); used to keep the space before the image loads. */
const DESKTOP = { w: 1200, h: 200 };
const MOBILE = { w: 640, h: 200 };
/** Screens narrower than this get the mobile image. */
const MOBILE_MAX_PX = 640;

/** A site banner chosen in the admin dashboard, or nothing at all (no empty gap) when there is none. */
export async function BannerSlot({ slot, category, subcategory, lang, t, narrow = false, className = "" }: {
  slot: BannerSlotName; category?: string; subcategory?: string; lang: Lang; t: Dict;
  /** In a narrow column (the ad page sidebar) the wide image would be too short to read: always use the mobile one. */
  narrow?: boolean;
  className?: string;
}) {
  const banner = await getBanner(slot, category, subcategory);
  if (!banner?.images.desktop || !banner.images.mobile) return null;
  const si = lang === "si";
  const desktop = (si && banner.images.desktop_si) || banner.images.desktop;
  const mobile = (si && banner.images.mobile_si) || banner.images.mobile;
  return (
    <aside aria-label={t.sponsored} className={className}>
      <BannerSeen url={`${PUBLIC_API_URL}/banners/${banner.id}/seen`}>
        <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-faint">{t.sponsored}</p>
        <a href={`${PUBLIC_API_URL}${banner.click_path}`} rel="sponsored noopener" className="block overflow-hidden rounded-xl shadow-sm transition hover:shadow-md">
          <picture>
            {!narrow && <source media={`(max-width: ${MOBILE_MAX_PX}px)`} srcSet={mobile} width={MOBILE.w} height={MOBILE.h} />}
            <img src={narrow ? mobile : desktop} alt={si ? banner.alt.si : banner.alt.en}
                 width={narrow ? MOBILE.w : DESKTOP.w} height={narrow ? MOBILE.h : DESKTOP.h}
                 loading="lazy" decoding="async" className="h-auto w-full" />
          </picture>
        </a>
      </BannerSeen>
    </aside>
  );
}
