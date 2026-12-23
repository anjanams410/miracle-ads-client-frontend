"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { Briefcase, Car, Check, Eye, HomeIcon, List, Pencil, Plus, Receipt, Refresh, Star, Trash } from "@/components/icons";
import { EmptyState, PageHeader } from "@/components/page-ui";
import { api, type ListingCard } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { adUrl, formatPriceRange } from "@/lib/format";
import type { Dict } from "@/lib/i18n";
import { catStyle } from "@/lib/category-style";

const STATUS_STYLE: Record<string, string> = {
  live: "bg-ok/10 text-ok ring-ok/30", pending: "bg-accent/15 text-ink ring-accent/50", rejected: "bg-danger/10 text-danger ring-danger/30",
  sold: "bg-muted text-faint ring-line", expired: "bg-muted text-faint ring-line",
};
const TABS = ["all", "live", "pending", "rejected", "expired", "sold"] as const;
const PLACEHOLDER = { jobs: Briefcase, vehicles: Car, property: HomeIcon } as const;

export default function MyAds() {
  const { t } = useLang();
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const [ads, setAds] = useState<ListingCard[] | null>(null);
  const [paid, setPaid] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");

  useEffect(() => {
    api<{ paid_promotions: boolean }>("/meta/features").then((f) => setPaid(f.paid_promotions)).catch(() => {});
  }, []);

  const load = useCallback(() => {
    if (token) api<ListingCard[]>("/me/listings", { token }).then(setAds);
  }, [token]);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/my-ads");
    load();
  }, [ready, user, router, load]);

  async function act(id: number, action: "sold" | "renew" | "delete") {
    if (action === "delete" && !confirm(t.confirmDelete)) return;
    await api(action === "delete" ? `/listings/${id}` : `/listings/${id}/${action}`,
              { method: action === "delete" ? "DELETE" : "POST", token });
    load();
  }

  if (!ads) return null;
  const countOf = (k: (typeof TABS)[number]) => (k === "all" ? ads.length : ads.filter((a) => a.status === k).length);
  const shown = tab === "all" ? ads : ads.filter((a) => a.status === tab);
  const action = "inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-brand-2/50 hover:text-link";

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader icon={<List />} title={t.myAds} subtitle={t.myAdsHelp}
        actions={<>
          {paid && <Link href="/payments" className="btn-secondary inline-flex items-center gap-1.5"><Receipt />{t.myPayments}</Link>}
          <Link href="/post" className="btn-cta"><Plus />{t.postAd}</Link>
        </>} />

      {ads.length === 0 ? (
        <EmptyState icon={<List />} title={t.noAdsYet}
          action={<Link href="/post" className="btn-primary inline-flex items-center gap-1.5"><Plus />{t.postAd}</Link>} />
      ) : (
        <>
          <div role="tablist" aria-label={t.myAds} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {TABS.filter((k) => k === "all" || countOf(k) > 0).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                        tab === k ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink hover:border-brand-2/50"}`}>
                {k === "all" ? t.statusAll : t[k as keyof Dict]}
                <span className={`rounded-full px-1.5 text-xs ${tab === k ? "bg-white/20" : "bg-muted text-faint"}`}>{countOf(k)}</span>
              </button>
            ))}
          </div>

          {shown.length === 0 && <p className="card p-8 text-center text-sm text-faint">{t.noAdsInTab}</p>}
          <ul className="space-y-3">
            {shown.map((ad) => {
              const Icon = PLACEHOLDER[ad.category as keyof typeof PLACEHOLDER] ?? HomeIcon;
              return (
                <li key={ad.id} className="card flex gap-4 p-3 sm:p-4">
                  <div className={`flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg text-2xl sm:h-24 sm:w-32 ${catStyle(ad.category).soft} ${catStyle(ad.category).text}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {ad.thumb_url ? <img src={ad.thumb_url} alt="" className="h-full w-full object-cover" /> : <Icon />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-start gap-2">
                      {ad.status === "live" ? (
                        <Link href={adUrl(ad)} className="line-clamp-2 font-semibold hover:text-link">{ad.title}</Link>
                      ) : (
                        <span className="line-clamp-2 font-semibold">{ad.title}</span>
                      )}
                      <span className={`ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STATUS_STYLE[ad.status] || ""}`}>
                        {t[ad.status as keyof Dict] || ad.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-price">{formatPriceRange(ad.price, ad.attributes)}</p>
                    {ad.status === "rejected" && ad.reject_reason && (
                      <p className="rounded-md bg-danger/10 px-2 py-1 text-xs text-danger">{t.rejectedBecause} {ad.reject_reason}</p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-2 pt-1">
                      {ad.status === "live" && <Link href={adUrl(ad)} className={action}><Eye />{t.view}</Link>}
                      {ad.status !== "sold" && <Link href={`/post?edit=${ad.id}`} className={action}><Pencil />{t.edit}</Link>}
                      {paid && ad.status === "live" && (
                        <Link href={`/promote/${ad.id}`} className={`${action} border-accent/60 bg-accent/10`}><Star />{t.promote}</Link>
                      )}
                      {(ad.status === "live" || ad.status === "expired") &&
                        <button type="button" onClick={() => act(ad.id, "sold")} className={action}><Check />{t.markSold}</button>}
                      {ad.status === "expired" &&
                        <button type="button" onClick={() => act(ad.id, "renew")} className={action}><Refresh />{t.renew}</button>}
                      <button type="button" onClick={() => act(ad.id, "delete")}
                              className={`${action} text-danger hover:border-danger/40 hover:text-danger`}><Trash />{t.delete}</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
