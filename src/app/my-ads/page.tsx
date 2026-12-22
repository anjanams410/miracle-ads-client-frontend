"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { BackButton } from "@/components/ui";
import { api, type ListingCard } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { adUrl, formatPrice } from "@/lib/format";
import type { Dict } from "@/lib/i18n";

const STATUS_STYLE: Record<string, string> = {
  live: "bg-ok text-white", pending: "bg-accent text-[#141c33]", rejected: "bg-danger text-white",
  sold: "bg-muted text-faint", expired: "bg-muted text-faint",
};

export default function MyAds() {
  const { t } = useLang();
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const [ads, setAds] = useState<ListingCard[] | null>(null);
  const [paid, setPaid] = useState(false);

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
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <BackButton fallback="/" />
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">{t.myAds}</h1>
        {paid && <Link href="/payments" className="text-sm font-medium text-link hover:underline">{t.myPayments}</Link>}
      </div>
      {ads.length === 0 && (
        <p className="card p-8 text-center text-faint">
          {t.noAdsYet} <Link href="/post" className="text-link hover:underline">{t.postAd}</Link>
        </p>
      )}
      {ads.map((ad) => (
        <div key={ad.id} className="card flex gap-3 p-3">
          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {ad.thumb_url && <img src={ad.thumb_url} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
              {ad.status === "live" ? (
                <Link href={adUrl(ad)} className="line-clamp-1 font-semibold hover:underline">{ad.title}</Link>
              ) : (
                <span className="line-clamp-1 font-semibold">{ad.title}</span>
              )}
              <span className={`ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[ad.status] || ""}`}>
                {t[ad.status as keyof Dict] || ad.status}
              </span>
            </div>
            <p className="text-sm font-semibold text-brand dark:text-link">{formatPrice(ad.price)}</p>
            {ad.status === "rejected" && ad.reject_reason && (
              <p className="text-xs text-danger">{t.rejectedBecause} {ad.reject_reason}</p>
            )}
            <div className="mt-1 flex flex-wrap gap-3 text-xs">
              {ad.status !== "sold" && <Link href={`/post?edit=${ad.id}`} className="text-link hover:underline">{t.edit}</Link>}
              {paid && ad.status === "live" && (
                <Link href={`/promote/${ad.id}`} className="font-semibold text-accent hover:underline">★ {t.promote}</Link>
              )}
              {(ad.status === "live" || ad.status === "expired") &&
                <button onClick={() => act(ad.id, "sold")} className="text-link hover:underline">{t.markSold}</button>}
              {ad.status === "expired" &&
                <button onClick={() => act(ad.id, "renew")} className="text-link hover:underline">{t.renew}</button>}
              <button onClick={() => act(ad.id, "delete")} className="text-danger hover:underline">{t.delete}</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
