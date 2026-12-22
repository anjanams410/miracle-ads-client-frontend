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
    <form role="search" className="mx-auto mt-6 flex max-w-2xl gap-2 rounded-xl bg-white/10 p-1.5 ring-1 ring-white/20 backdrop-blur"
          onSubmit={(e) => { e.preventDefault(); const v = q.trim(); router.push(v ? `/ads?q=${encodeURIComponent(v)}` : "/ads"); }}>
      <SearchInput value={q} onChange={setQ} name="q" placeholder={t.searchPlaceholder} aria-label={t.search}
                   className="min-w-0 flex-1" maxLength={100}
                   inputClassName="h-12 border-0 bg-white text-base text-[#141c33] shadow-none dark:bg-white" />
      <button className="rounded-lg bg-brand-2 px-5 font-semibold text-white transition hover:brightness-110 sm:px-7">{t.search}</button>
    </form>
  );
}
