"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type Category, type District, type ListingCard as Card } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useSaved } from "@/lib/saved";
import { Bookmark, SearchIcon } from "./icons";
import { ListingCard } from "./listing-card";
import { useLang } from "./providers";
import { EmptyState, PageHeader } from "./page-ui";

export function SavedList({ categories, districts }: { categories: Category[]; districts: District[] }) {
  const { lang, t } = useLang();
  const { user, token, ready } = useAuth();
  const { isSaved, ids, sync } = useSaved();
  const router = useRouter();
  const [ads, setAds] = useState<Card[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!user) { router.replace("/login?next=/saved"); return; }
    api<Card[]>("/me/saved", { token })
      .then((list) => { setAds(list); sync(list.map((a) => a.id)); })
      .catch(() => setFailed(true));
  }, [ready, user, token, router, sync]);

  // Un-hearting on this page hides the card at once (it stays fetched, so re-hearting is not possible here by design).
  const visible = ads && ids ? ads.filter((a) => isSaved(a.id)) : ads;

  return (
    <div className="space-y-4">
      <PageHeader icon={<Bookmark />} title={t.savedAds} subtitle={t.savedHelp}
        actions={visible && visible.length > 0 ? (
          <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand dark:text-link">{visible.length} {t.ads}</span>
        ) : undefined} />

      {failed && <p role="alert" className="card p-6 text-center text-danger">{t.saveFailed}</p>}
      {!visible && !failed && (
        <div className="grid gap-3 md:grid-cols-2" aria-busy="true">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />)}
        </div>
      )}
      {visible && visible.length === 0 && (
        <EmptyState icon={<Bookmark />} title={t.savedEmpty} text={t.savedEmptyHelp}
          action={<Link href="/ads" className="btn-primary inline-flex items-center gap-2"><SearchIcon />{t.browseAds}</Link>} />
      )}
      {visible && visible.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((ad) => (
            <ListingCard key={ad.id} ad={ad} categories={categories} districts={districts} lang={lang} t={t}
              badge={ad.status === "sold" ? (
                <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-[11px] font-bold text-white">{t.sold}</span>
              ) : null} />
          ))}
        </div>
      )}
    </div>
  );
}
