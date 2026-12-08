"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useLang } from "./providers";

export function Header({ siteName }: { siteName: string }) {
  const { t, lang } = useLang();
  const { user, ready, logout } = useAuth();
  const router = useRouter();

  function switchLang() {
    document.cookie = `lang=${lang === "si" ? "en" : "si"}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-brand text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          {siteName}
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <button onClick={switchLang} className="rounded px-2 py-1 hover:bg-white/10" aria-label="Change language">
            {lang === "si" ? "English" : "සිංහල"}
          </button>
          {ready && user && (
            <>
              <Link href="/my-ads" className="rounded px-2 py-1 hover:bg-white/10">{t.myAds}</Link>
              <Link href="/account" className="hidden rounded px-2 py-1 hover:bg-white/10 sm:block">{t.account}</Link>
              <button
                onClick={() => { logout(); router.push("/"); }}
                className="hidden rounded px-2 py-1 hover:bg-white/10 sm:block"
              >
                {t.logout}
              </button>
            </>
          )}
          {ready && !user && (
            <Link href="/login" className="rounded px-2 py-1 hover:bg-white/10">{t.login}</Link>
          )}
          <Link href="/post" className="ml-1 rounded-md bg-accent px-3 py-1.5 font-semibold text-ink hover:brightness-95">
            {t.postAd}
          </Link>
        </nav>
      </div>
    </header>
  );
}
