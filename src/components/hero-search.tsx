"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "./providers";
import { SearchInput } from "./ui";

export function HeroSearch() {
  const { t } = useLang();
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form role="search" className="mt-5 flex max-w-2xl gap-2 rounded-2xl bg-surface p-1.5 shadow-xl shadow-brand/10 ring-1 ring-line"
          onSubmit={(e) => { e.preventDefault(); const v = q.trim(); router.push(v ? `/ads?q=${encodeURIComponent(v)}` : "/ads"); }}>
      <SearchInput value={q} onChange={setQ} name="q" placeholder={t.searchPlaceholder} aria-label={t.search}
                   className="min-w-0 flex-1" maxLength={100}
                   inputClassName="h-11 border-0 bg-transparent text-base shadow-none focus:ring-0" />
      <button className="btn-cta rounded-xl px-5 sm:px-7">{t.search}</button>
    </form>
  );
}
