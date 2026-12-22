"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Category, District } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { ChevronDown, SlidersIcon } from "./icons";
import { useLang } from "./providers";

const SORTS = ["newest", "price_asc", "price_desc"] as const;

/** Pill dropdowns above the home results. Each change rewrites the home URL, so a filtered view can be shared. */
export function HomeFilterBar({ categories, districts, params }: {
  categories: Category[]; districts: District[]; params: Record<string, string>;
}) {
  const { t, lang } = useLang();
  const router = useRouter();

  function set(key: string, value: string) {
    const next: Record<string, string> = { ...params, [key]: value };
    if (!value) delete next[key];
    delete next.page; // a new filter starts again at page 1
    if (key === "category") delete next.subcategory;
    if (next.sort === "newest") delete next.sort;
    const qs = new URLSearchParams(next).toString();
    router.push(qs ? `/?${qs}#browse` : "/#browse", { scroll: false });
  }

  const sortLabel: Record<(typeof SORTS)[number], string> = {
    newest: t.sortNewest, price_asc: t.sortPriceAsc, price_desc: t.sortPriceDesc,
  };
  const pill = (active: boolean) =>
    `relative inline-flex h-10 items-center rounded-full border text-sm font-medium shadow-sm transition focus-within:ring-2 focus-within:ring-brand-2/30 ${
      active ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink hover:border-brand-2/50"}`;
  // the native <select> stays on top (transparent) so keyboard, screen readers and mobile pickers all work
  const select = "absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full opacity-0";

  const pillSelect = (field: "district" | "category" | "sort", name: string, label: string, value: string,
                      active: boolean, options: React.ReactNode) => (
    <label className={pill(active)}>
      <span className="pointer-events-none flex items-center gap-1.5 pl-4 pr-3">
        <span className="max-w-[10rem] truncate">{label}</span><ChevronDown className="opacity-70" />
      </span>
      <select aria-label={name} className={select} value={value} onChange={(e) => set(field, e.target.value)}>
        {options}
      </select>
    </label>
  );

  const district = districts.find((d) => d.slug === params.district);
  const category = categories.find((c) => c.slug === params.category);
  const sort = (SORTS as readonly string[]).includes(params.sort) ? (params.sort as (typeof SORTS)[number]) : "newest";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/ads?${new URLSearchParams(params)}`} aria-label={t.filters} title={t.filters}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-2/40 bg-brand-soft text-lg text-brand shadow-sm transition hover:bg-brand hover:text-white dark:text-link">
        <SlidersIcon />
      </Link>
      {pillSelect("district", t.district, district ? pick(district.label, lang) : t.allSriLanka, params.district || "", !!district, <>
        <option value="">{t.allSriLanka}</option>
        {districts.map((d) => <option key={d.slug} value={d.slug}>{pick(d.label, lang)}</option>)}
      </>)}
      {pillSelect("category", t.category, category ? pick(category.label, lang) : t.category, params.category || "", !!category, <>
        <option value="">{t.allCategories}</option>
        {categories.map((c) => <option key={c.slug} value={c.slug}>{pick(c.label, lang)}</option>)}
      </>)}
      {pillSelect("sort", t.sort, sort === "newest" ? t.sort : sortLabel[sort], sort, sort !== "newest",
        SORTS.map((o) => <option key={o} value={o}>{sortLabel[o]}</option>))}
      {(district || category || sort !== "newest" || params.subcategory) && (
        <button type="button" onClick={() => router.push("/#browse", { scroll: false })}
                className="h-10 rounded-full px-3 text-sm font-medium text-link hover:bg-brand-soft">
          {t.clearFilters}
        </button>
      )}
    </div>
  );
}
