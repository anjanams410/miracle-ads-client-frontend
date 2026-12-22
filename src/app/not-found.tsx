import Link from "next/link";
import { HomeIcon, SearchIcon } from "@/components/icons";
import { NoResultsArt } from "@/components/illustrations";
import { getDict } from "@/lib/server";

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <span aria-hidden className="text-7xl font-extrabold tracking-tight text-brand/15 dark:text-link/20">404</span>
      <div className="-mt-10"><NoResultsArt /></div>
      <h1 className="mt-4 text-2xl font-bold">{t.notFoundTitle}</h1>
      <p className="mt-2 text-sm text-faint">{t.notFoundText}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary inline-flex items-center gap-1.5"><HomeIcon />{t.goHome}</Link>
        <Link href="/ads" className="btn-secondary inline-flex items-center gap-1.5"><SearchIcon />{t.browseAds}</Link>
      </div>
    </div>
  );
}
