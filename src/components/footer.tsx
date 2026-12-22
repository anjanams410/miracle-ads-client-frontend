import Image from "next/image";
import Link from "next/link";
import type { Dict, Lang } from "@/lib/i18n";
import { pick } from "@/lib/i18n";
import { landingUrl } from "@/lib/seo";
import type { NavCategory } from "./header";
import { ChevronRight, Mail, Phone, Plus, Shield } from "./icons";

const PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE;
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export function Footer({ siteName, categories, lang, t }: { siteName: string; categories: NavCategory[]; lang: Lang; t: Dict }) {
  const heading = "mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/50";
  const link = "inline-flex items-center gap-1 text-sm text-white/75 transition hover:text-white";
  return (
    <footer className="mt-16 bg-[#121b3d] text-white">
      {/* call to action */}
      <div className="border-b border-white/10 bg-gradient-to-r from-[#203064] to-[#4660aa]">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold">{t.footerCtaTitle}</p>
            <p className="mt-1 text-sm text-white/80">{t.footerCtaText}</p>
          </div>
          <Link href="/post" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#203064] shadow-lg transition hover:bg-white/90">
            <Plus />{t.postAd}
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo-mark-white.png" alt="" width={40} height={40} />
            <span className="text-lg font-extrabold tracking-tight">{siteName}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{t.footerAbout}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/80">
            <Shield className="text-sm" />{t.trustVerified}
          </p>
        </div>

        <nav aria-label={t.footerBrowse}>
          <p className={heading}>{t.footerBrowse}</p>
          <ul className="space-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}><Link href={landingUrl(c.slug)} className={link}>{pick(c.label, lang)}</Link></li>
            ))}
            <li><Link href="/ads" className={link}>{t.viewAll}<ChevronRight /></Link></li>
          </ul>
        </nav>

        <nav aria-label={t.footerHelp}>
          <p className={heading}>{t.footerHelp}</p>
          <ul className="space-y-2.5">
            <li><Link href="/contact" className={link}>{t.contactUs}</Link></li>
            <li><Link href="/terms" className={link}>{t.terms}</Link></li>
            <li><Link href="/privacy" className={link}>{t.privacy}</Link></li>
            <li><Link href="/prohibited" className={link}>{t.prohibitedItems}</Link></li>
          </ul>
        </nav>

        <div>
          <p className={heading}>{t.contactUs}</p>
          <ul className="space-y-2.5 text-sm text-white/75">
            {PHONE && <li><a href={`tel:${PHONE}`} className={link}><Phone />{PHONE}</a></li>}
            {EMAIL && <li><a href={`mailto:${EMAIL}`} className={link}><Mail />{EMAIL}</a></li>}
            <li>{t.responseTime}: {t.responseTimeValue}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-white/55 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {siteName}. {t.allRights}</p>
          <p>{t.footerCompany}</p>
        </div>
      </div>
    </footer>
  );
}
