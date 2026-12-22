import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { ContactBox, Gallery, ReportButton } from "@/components/ad-widgets";
import { ChevronRight, Clock, Eye, MapPin, Shield } from "@/components/icons";
import { SaveButton } from "@/components/save-button";
import { BackButton } from "@/components/ui";
import { api, ApiError, getCategories, getDistricts, type Listing } from "@/lib/api";
import { cityName } from "@/lib/cities";
import { adUrl, districtName, formatPrice, idFromSlug, subName, timeAgo } from "@/lib/format";
import { pick, type Dict } from "@/lib/i18n";
import { landingUrl } from "@/lib/seo";
import { getDict } from "@/lib/server";

type Params = Promise<{ slugId: string }>;

const load = cache(async (slugId: string): Promise<Listing | null> => {
  const id = idFromSlug(slugId);
  if (!id) return null;
  try {
    return await api<Listing>(`/listings/${id}`, { cache: "no-store" });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const ad = await load((await params).slugId);
  if (!ad) return { title: "Ad not found" };
  return {
    title: ad.title,
    description: ad.description.slice(0, 160),
    alternates: { canonical: adUrl(ad) },
    openGraph: { title: ad.title, description: ad.description.slice(0, 160), images: ad.images.slice(0, 1).map((i) => i.url) },
  };
}

function jobJsonLd(ad: Listing, district: string) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: ad.title,
    description: ad.description,
    datePosted: ad.published_at,
    validThrough: ad.attributes.deadline || ad.expires_at,
    employmentType: String(ad.attributes.job_type || "").toUpperCase().replace("-", "_"),
    hiringOrganization: { "@type": "Organization", name: ad.attributes.employer },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: ad.city || district, addressRegion: district, addressCountry: "LK" },
    },
    ...(ad.price ? { baseSalary: { "@type": "MonetaryAmount", currency: "LKR", value: { "@type": "QuantitativeValue", value: ad.price, unitText: "MONTH" } } } : {}),
  };
}

/** Safety advice that fits the category: "check the item before paying" makes no sense for a job ad. */
function safetyTip(category: string, t: Dict): string {
  if (category === "jobs") return t.safetyJobs;
  if (category === "vehicles") return t.safetyVehicles;
  if (category === "property") return t.safetyProperty;
  return t.safety;
}

export default async function AdPage({ params }: { params: Params }) {
  const { slugId } = await params;
  const ad = await load(slugId);
  if (!ad) notFound();
  if (slugId !== `${ad.slug}-${ad.id}`) permanentRedirect(adUrl(ad));

  const { lang, t } = await getDict();
  const [categories, districts] = await Promise.all([getCategories(), getDistricts()]);
  const cat = categories.find((c) => c.slug === ad.category)!;
  const district = districtName(districts, ad.district, lang);
  const city = cityName(ad.district, ad.city, lang);
  const fields = cat.fields.filter((f) => ad.attributes[f.key] !== undefined && ad.attributes[f.key] !== "");

  return (
    <article className="space-y-4">
      {ad.category === "jobs" && (
        <script type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jobJsonLd(ad, districtName(districts, ad.district, "en"))).replace(/</g, "\\u003c") }} />
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <BackButton fallback={landingUrl(ad.category, ad.subcategory)} />
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-faint">
          <Link href="/" className="hover:text-link">{t.home}</Link><ChevronRight />
          <Link href={landingUrl(ad.category)} className="hover:text-link">{pick(cat.label, lang)}</Link><ChevronRight />
          <Link href={landingUrl(ad.category, ad.subcategory)} className="hover:text-link">
            {subName(categories, ad.category, ad.subcategory, lang)}
          </Link>
        </nav>
      </div>

      <header>
        <h1 className="text-2xl font-bold sm:text-3xl">{ad.title}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-faint">
          <span className="flex items-center gap-1"><Clock />{t.postedOn} {timeAgo(ad.published_at, lang)}</span>
          <span className="flex items-center gap-1"><MapPin />{district}{city ? `, ${city}` : ""}</span>
          <span className="flex items-center gap-1"><Eye />{ad.views} {t.views}</span>
        </p>
        {ad.status === "sold" && <p className="mt-2 inline-block rounded bg-danger px-2 py-0.5 text-sm font-bold text-white">{t.sold}</p>}
      </header>

      <div className="grid gap-5 md:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Gallery images={ad.images} title={ad.title} />
          <p className="text-3xl font-bold text-price">
            {formatPrice(ad.price)}
            {ad.price_negotiable && <span className="ml-2 text-sm font-normal text-faint">{t.negotiable}</span>}
          </p>

          {fields.length > 0 && (
            <section className="card p-5">
              <h2 className="mb-3 font-semibold">{t.details}</h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                {fields.map((f) => {
                  const v = ad.attributes[f.key];
                  const shown = f.type === "select" ? pick(f.options?.find((o) => o.value === v)?.label, lang)
                    : typeof v === "number" ? v.toLocaleString("en-LK") : String(v);
                  return (
                    <div key={f.key}>
                      <dt className="text-xs text-faint">{pick(f.label, lang)}</dt>
                      <dd className="font-medium">{shown}</dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          )}

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">{t.description}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed">{ad.description}</p>
          </section>
        </div>

        <aside className="space-y-3 md:sticky md:top-20 md:self-start">
          <div className="card p-5">
            <p className="text-xs text-faint">{t.forSaleBy}</p>
            <p className="font-semibold">{ad.seller.name}</p>
            <p className="mb-3 text-xs text-faint">{t.memberSince} {new Date(ad.seller.member_since).getFullYear()}</p>
            {ad.status !== "sold" && <ContactBox phone={ad.contact_phone} title={ad.title} />}
            <SaveButton id={ad.id} variant="full" className="mt-2 block" />
          </div>
          <div className="rounded-xl border border-brand-2/20 bg-brand-soft p-4 text-sm">
            <p className="mb-1 flex items-center gap-1.5 font-semibold text-ink"><Shield className="text-base text-brand-2" />{t.safetyTitle}</p>
            <p className="leading-relaxed text-faint">{safetyTip(ad.category, t)}</p>
          </div>
          <ReportButton id={ad.id} />
        </aside>
      </div>
    </article>
  );
}
