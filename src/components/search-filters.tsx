"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category, District } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { cleanUrlFor } from "@/lib/seo";
import { useLang } from "./providers";

type Params = Record<string, string>;

export function SearchFilters({ categories, districts, params }: {
  categories: Category[]; districts: District[]; params: Params;
}) {
  const { t, lang } = useLang();
  const router = useRouter();
  const [p, setP] = useState<Params>(params);
  const cat = categories.find((c) => c.slug === p.category);
  const filterFields = (cat?.fields || []).filter(
    (f) => f.filter && (!f.only_in || !p.subcategory || f.only_in.includes(p.subcategory)) &&
      (!f.not_in || !p.subcategory || !f.not_in.includes(p.subcategory)),
  );

  function set(key: string, value: string) {
    setP((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "category") {
        // attribute filters and subcategory belong to a category
        for (const k of Object.keys(next)) if (k.startsWith("a.") || k === "subcategory") delete next[k];
      }
      return next;
    });
  }

  function apply(e?: React.FormEvent) {
    e?.preventDefault();
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(p)) if (v && k !== "page") qs.set(k, v);
    const clean = cleanUrlFor(Object.fromEntries(qs));
    router.push(clean || `/ads?${qs.toString()}`);
  }

  const input = "w-full rounded-md border border-line bg-surface px-2.5 py-2 text-sm text-ink";
  const lbl = "mb-1 block text-xs font-medium text-faint";

  return (
    <form onSubmit={apply} className="space-y-3 rounded-lg border border-line bg-surface p-3">
      <div>
        <label className={lbl}>{t.search}</label>
        <input className={input} value={p.q || ""} onChange={(e) => set("q", e.target.value)}
               placeholder={t.searchPlaceholder} />
      </div>
      <div>
        <label className={lbl}>{t.category}</label>
        <select className={input} value={p.category || ""} onChange={(e) => set("category", e.target.value)}>
          <option value="">{t.allCategories}</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{pick(c.label, lang)}</option>)}
        </select>
      </div>
      {cat && (
        <div>
          <label className={lbl}>{t.subcategory}</label>
          <select className={input} value={p.subcategory || ""} onChange={(e) => set("subcategory", e.target.value)}>
            <option value="">{t.all}</option>
            {cat.subcategories.map((s) => <option key={s.slug} value={s.slug}>{pick(s.label, lang)}</option>)}
          </select>
        </div>
      )}
      <div>
        <label className={lbl}>{t.location}</label>
        <select className={input} value={p.district || ""} onChange={(e) => set("district", e.target.value)}>
          <option value="">{t.allSriLanka}</option>
          {districts.map((d) => <option key={d.slug} value={d.slug}>{pick(d.label, lang)}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={lbl}>{t.priceMin}</label>
          <input className={input} inputMode="numeric" value={p.price_min || ""}
                 onChange={(e) => set("price_min", e.target.value.replace(/\D/g, ""))} />
        </div>
        <div>
          <label className={lbl}>{t.priceMax}</label>
          <input className={input} inputMode="numeric" value={p.price_max || ""}
                 onChange={(e) => set("price_max", e.target.value.replace(/\D/g, ""))} />
        </div>
      </div>
      {filterFields.map((f) =>
        f.type === "select" ? (
          <div key={f.key}>
            <label className={lbl}>{pick(f.label, lang)}</label>
            <select className={input} value={p[`a.${f.key}`] || ""} onChange={(e) => set(`a.${f.key}`, e.target.value)}>
              <option value="">{t.all}</option>
              {f.options?.map((o) => <option key={o.value} value={o.value}>{pick(o.label, lang)}</option>)}
            </select>
          </div>
        ) : f.type === "int" ? (
          <div key={f.key}>
            <label className={lbl}>{pick(f.label, lang)}</label>
            <div className="grid grid-cols-2 gap-2">
              <input className={input} inputMode="numeric" placeholder={t.min} value={p[`a.${f.key}_min`] || ""}
                     onChange={(e) => set(`a.${f.key}_min`, e.target.value.replace(/\D/g, ""))} />
              <input className={input} inputMode="numeric" placeholder={t.max} value={p[`a.${f.key}_max`] || ""}
                     onChange={(e) => set(`a.${f.key}_max`, e.target.value.replace(/\D/g, ""))} />
            </div>
          </div>
        ) : (
          <div key={f.key}>
            <label className={lbl}>{pick(f.label, lang)}</label>
            <input className={input} value={p[`a.${f.key}`] || ""} onChange={(e) => set(`a.${f.key}`, e.target.value)} />
          </div>
        ),
      )}
      <div>
        <label className={lbl}>{t.sort}</label>
        <select className={input} value={p.sort || "newest"} onChange={(e) => set("sort", e.target.value)}>
          <option value="newest">{t.sortNewest}</option>
          <option value="price_asc">{t.sortPriceAsc}</option>
          <option value="price_desc">{t.sortPriceDesc}</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 rounded-md bg-brand py-2 text-sm font-semibold text-white">{t.apply}</button>
        <button type="button" onClick={() => router.push("/ads")}
                className="rounded-md border border-line px-3 py-2 text-sm text-ink">{t.clear}</button>
      </div>
    </form>
  );
}
