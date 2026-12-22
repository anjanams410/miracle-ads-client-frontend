"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Label } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useSaved } from "@/lib/saved";
import type { Lang } from "@/lib/i18n";
import { Bookmark, ChevronDown, List, LogOut, Menu, Plus, User, XIcon } from "./icons";
import { useLang } from "./providers";

export type NavCategory = { slug: string; label: Label };

/** Close a popup on outside click / Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, close]);
  return ref;
}

function LangToggle({ lang, onSwitch, onDark = false }: { lang: Lang; onSwitch: (l: Lang) => void; onDark?: boolean }) {
  const opt = (l: Lang, text: string) => (
    <button type="button" lang={l} onClick={() => l !== lang && onSwitch(l)} aria-pressed={lang === l}
            className={`rounded-md px-2.5 py-1 text-sm font-semibold leading-5 transition ${lang === l ? "bg-surface text-ink shadow-sm" : onDark ? "text-white/90 hover:text-white" : "text-faint hover:text-ink"}`}>
      {text}
    </button>
  );
  return (
    <div className={`inline-flex rounded-lg p-0.5 ${onDark ? "bg-white/10 ring-1 ring-white/15" : "bg-muted"}`} role="group" aria-label="Language">
      {opt("si", "සිං")}{opt("en", "EN")}
    </div>
  );
}

function Avatar({ name, onDark = false }: { name: string; onDark?: boolean }) {
  return (
    <span aria-hidden className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold uppercase ${onDark ? "bg-white text-brand" : "bg-brand text-white"}`}>
      {name.trim().charAt(0) || "?"}
    </span>
  );
}

export function Header({ siteName }: { siteName: string }) {
  const { t, lang } = useLang();
  const { user, ready, logout } = useAuth();
  const { count: savedCount } = useSaved();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useDismiss(userOpen, () => setUserOpen(false));

  // close menus when the route changes
  useEffect(() => { setMobileOpen(false); setUserOpen(false); }, [pathname]);
  // no page scroll behind the open mobile menu
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  function switchLang(l: Lang) {
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }
  function signOut() {
    logout();
    setUserOpen(false); setMobileOpen(false);
    router.replace("/");
  }

  const [first, ...rest] = siteName.split(" ");
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const menuItem = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-muted";

  return (
    // Navy brand bar (logo colour). Solid, so text contrast never depends on what scrolls underneath.
    <header className="sticky top-0 z-40 border-b border-white/10 bg-chrome text-white shadow-[0_2px_12px_rgba(8,40,72,0.3)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        {/* brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={siteName}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
            <Image src="/logo-mark.png" alt="" width={30} height={30} priority />
          </span>
          <span className="text-[18px] font-extrabold leading-none tracking-tight">
            <span>
              <span className="text-white">{first}</span>
              {rest.length > 0 && <span className="text-chrome-accent"> {rest.join(" ")}</span>}
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block"><LangToggle lang={lang} onSwitch={switchLang} onDark /></div>

          {/* saved ads */}
          <Link href="/saved" aria-label={`${t.savedAds}${savedCount ? ` (${savedCount})` : ""}`} title={t.savedAds}
                className={`relative flex h-10 w-10 items-center justify-center rounded-lg text-xl transition hover:bg-white/10 ${isActive("/saved") ? "bg-white/10" : ""}`}>
            <Bookmark className={savedCount ? "fill-current" : ""} />
            {savedCount > 0 && (
              <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-[#141c33] ring-2 ring-chrome">
                {savedCount > 99 ? "99+" : savedCount}
              </span>
            )}
          </Link>

          {/* account (desktop) */}
          {ready && user && (
            <div ref={userRef} className="relative hidden sm:block">
              <button type="button" onClick={() => setUserOpen((v) => !v)} aria-expanded={userOpen} aria-haspopup="menu"
                      className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 py-1 pl-1 pr-2.5 transition hover:bg-white/15">
                <Avatar name={user.name} onDark />
                <span className="max-w-[9rem] truncate text-sm font-medium">{user.name}</span>
                <ChevronDown className={`text-white/70 transition ${userOpen ? "rotate-180" : ""}`} />
              </button>
              {userOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-line bg-surface p-1.5 text-ink shadow-xl">
                  <div className="border-b border-line px-3 pb-2.5 pt-1.5">
                    <p className="text-xs text-faint">{t.signedInAs}</p>
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-faint">{user.email || (user.phone ? "0" + user.phone.replace(/^\+94/, "") : "")}</p>
                  </div>
                  <div className="pt-1.5">
                    <Link role="menuitem" href="/my-ads" className={menuItem}><List className="text-base text-faint" />{t.myAds}</Link>
                    <Link role="menuitem" href="/saved" className={menuItem}>
                      <Bookmark className="text-base text-faint" />{t.savedAds}
                      {savedCount > 0 && <span className="ml-auto rounded-full bg-muted px-2 text-xs text-faint">{savedCount}</span>}
                    </Link>
                    <Link role="menuitem" href="/account" className={menuItem}><User className="text-base text-faint" />{t.account}</Link>
                    <button role="menuitem" type="button" onClick={signOut} className={menuItem.replace("text-ink", "text-danger") + " hover:bg-danger/10"}>
                      <LogOut className="text-base" />{t.logout}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          {ready && !user && (
            <div className="hidden items-center gap-1 sm:flex">
              <Link href="/login" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white">{t.login}</Link>
              <Link href="/register" className="hidden whitespace-nowrap rounded-lg border border-white/30 lg:inline-block px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/10">{t.register}</Link>
            </div>
          )}

          <Link href="/post" aria-label={t.postAd}
                className="btn-cta h-10 w-10 whitespace-nowrap px-0 shadow-md shadow-black/20 sm:w-auto sm:px-4">
            <Plus className="text-lg sm:text-base" />
            <span className="hidden sm:inline">{t.postAd}</span>
          </Link>

          {/* mobile menu button */}
          <button type="button" onClick={() => setMobileOpen(true)} aria-label={t.menu} aria-expanded={mobileOpen}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 text-xl text-white sm:hidden">
            <Menu />
          </button>
        </div>
      </div>

      {/* mobile drawer: portalled to <body> so it is never clipped by the sticky header */}
      {mobileOpen && createPortal(
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label={t.menu}>
          <button type="button" aria-label={t.closeMenu} onClick={() => setMobileOpen(false)}
                  className="absolute inset-0 bg-[#0c1222]/50 backdrop-blur-sm" />
          <div className="absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col bg-surface text-ink shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <span className="font-bold">{t.menu}</span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label={t.closeMenu}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-xl hover:bg-muted"><XIcon /></button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {ready && user ? (
                <div className="flex items-center gap-3 rounded-xl bg-muted p-3">
                  <Avatar name={user.name} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-faint">{user.email || (user.phone ? "0" + user.phone.replace(/^\+94/, "") : "")}</p>
                  </div>
                </div>
              ) : ready && (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" className="btn-secondary">{t.login}</Link>
                  <Link href="/register" className="btn-primary">{t.register}</Link>
                </div>
              )}

              {ready && user && (
                <div>
                  <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-faint">{t.account}</p>
                  <Link href="/my-ads" className={menuItem}><List className="text-base text-faint" />{t.myAds}</Link>
                  <Link href="/saved" className={menuItem}>
                    <Bookmark className="text-base text-faint" />{t.savedAds}
                    {savedCount > 0 && <span className="ml-auto rounded-full bg-muted px-2 text-xs text-faint">{savedCount}</span>}
                  </Link>
                  <Link href="/account" className={menuItem}><User className="text-base text-faint" />{t.account}</Link>
                </div>
              )}

              <div className="flex items-center justify-between px-3">
                <span className="text-sm font-medium">{t.language}</span>
                <LangToggle lang={lang} onSwitch={switchLang} />
              </div>
            </div>
            <div className="space-y-2 border-t border-line p-4">
              <Link href="/post" className="btn-cta w-full py-3"><Plus />{t.postAd}</Link>
              {ready && user && (
                <button type="button" onClick={signOut} className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-danger hover:bg-danger/10">
                  <LogOut />{t.logout}
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
