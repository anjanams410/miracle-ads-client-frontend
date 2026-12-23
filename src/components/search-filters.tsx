"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { Category, District } from "@/lib/api";
import { pick } from "@/lib/i18n";
import { cleanUrlFor } from "@/lib/seo";
import { useLang } from "./providers";
import { CitySelect, SearchInput } from "./ui";

type Params = Record<string, string>;

export function SearchFilters({ categories, districts, params }: {
  categories: Category[]; districts: District[]; params: Params;
}) {
  const { t, lang } = useLang();
  const router = useRouter();
  const [p, setP] = useState<Params>(params);
  const uid = useId(); // the form renders twice (mobile + desktop): ids must stay unique
  const fid = (name: string) => `${uid}-${name}`;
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
      if (key === "district") delete next.city; // a city belongs to a district
      return next;
    });
  }

  function go(params: Params) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") qs.set(k, v);
    const clean = cleanUrlFor(Object.fromEntries(qs));
    router.push(clean || `/ads?${qs.toString()}`);
  }

  function apply(e?: React.FormEvent) {
    e?.preventDefault();
    go(p);
  }

  const lbl = "mb-1 block text-xs font-semibold uppercase tracking-wide text-faint";

  return (
    <form onSubmit={apply} role="search" className="card space-y-4 p-4">
      <div>
        <label className={lbl} htmlFor={fid("q")}>{t.search}</label>
        <SearchInput id={fid("q")} value={p.q || ""} onChange={(v) => set("q", v)} placeholder={t.searchPlaceholder} maxLength={100}
                     onClear={() => { if (params.q) go({ ...p, q: "" }); }} />
      </div>
      <div>
        <label className={lbl} htmlFor={fid("cat")}>{t.category}</label>
        <select id={fid("cat")} className="field" value={p.category || ""} onChange={(e) => set("category", e.target.value)}>
          <option value="">{t.allCategories}</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{pick(c.label, lang)}</option>)}
        </select>
      </div>
      {cat && (
        <div>
          <label className={lbl} htmlFor={fid("sub")}>{t.subcategory}</label>
          <select id={fid("sub")} className="field" value={p.subcategory || ""} onChange={(e) => set("subcategory", e.target.value)}>
            <option value="">{t.all}</option>
            {cat.subcategories.map((s) => <option key={s.slug} value={s.slug}>{pick(s.label, lang)}</option>)}
          </select>
        </div>
      )}
      <div>
        <label className={lbl} htmlFor={fid("district")}>{t.district}</label>
        <select id={fid("district")} className="field" value={p.district || ""} onChange={(e) => set("district", e.target.value)}>
          <option value="">{t.allSriLanka}</option>
          {districts.map((d) => <option key={d.slug} value={d.slug}>{pick(d.label, lang)}</option>)}
        </select>
      </div>
      {p.district && (
        <div>
          <label className={lbl} htmlFor={fid("city")}>{t.city}</label>
          <CitySelect key={p.district} id={fid("city")} district={p.district} value={p.city || ""} emptyLabel={t.allCities}
                      onChange={(v) => set("city", v)} />
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={lbl} htmlFor={fid("pmin")}>{t.priceMin}</label>
          <input id={fid("pmin")} className="field" inputMode="numeric" value={p.price_min || ""}
                 onChange={(e) => set("price_min", e.target.value.replace(/\D/g, ""))} />
        </div>
        <div>
          <label className={lbl} htmlFor={fid("pmax")}>{t.priceMax}</label>
          <input id={fid("pmax")} className="field" inputMode="numeric" value={p.price_max || ""}
                 onChange={(e) => set("price_max", e.target.value.replace(/\D/g, ""))} />
        </div>
      </div>
      {filterFields.map((f) =>
        f.type === "select" ? (
          <div key={f.key}>
            <label className={lbl} htmlFor={fid(f.key)}>{pick(f.label, lang)}</label>
            <select id={fid(f.key)} className="field" value={p[`a.${f.key}`] || ""} onChange={(e) => set(`a.${f.key}`, e.target.value)}>
              <option value="">{t.all}</option>
              {f.options?.map((o) => <option key={o.value} value={o.value}>{pick(o.label, lang)}</option>)}
            </select>
          </div>
        ) : f.type === "int" ? (
          <div key={f.key}>
            <span className={lbl}>{pick(f.label, lang)}</span>
            <div className="grid grid-cols-2 gap-2">
              <input className="field" inputMode="numeric" placeholder={t.min} aria-label={`${pick(f.label, lang)} ${t.min}`}
                     value={p[`a.${f.key}_min`] || ""} onChange={(e) => set(`a.${f.key}_min`, e.target.value.replace(/\D/g, ""))} />
              <input className="field" inputMode="numeric" placeholder={t.max} aria-label={`${pick(f.label, lang)} ${t.max}`}
                     value={p[`a.${f.key}_max`] || ""} onChange={(e) => set(`a.${f.key}_max`, e.target.value.replace(/\D/g, ""))} />
            </div>
          </div>
        ) : (
          <div key={f.key}>
            <label className={lbl} htmlFor={fid(f.key)}>{pick(f.label, lang)}</label>
            <input id={fid(f.key)} className="field" value={p[`a.${f.key}`] || ""} autoComplete="off"
                   list={f.suggest?.length ? fid(`${f.key}-list`) : undefined} onChange={(e) => set(`a.${f.key}`, e.target.value)} />
            {f.suggest && f.suggest.length > 0 && (
              <datalist id={fid(`${f.key}-list`)}>{f.suggest.map((s) => <option key={s} value={s} />)}</datalist>
            )}
          </div>
        ),
      )}
      <div>
        <label className={lbl} htmlFor={fid("sort")}>{t.sort}</label>
        <select id={fid("sort")} className="field" value={p.sort || "newest"} onChange={(e) => set("sort", e.target.value)}>
          <option value="newest">{t.sortNewest}</option>
          <option value="price_asc">{t.sortPriceAsc}</option>
          <option value="price_desc">{t.sortPriceDesc}</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button className="btn-primary flex-1">{t.apply}</button>
        <button type="button" onClick={() => router.push("/ads")} className="btn-secondary">{t.clear}</button>
      </div>
    </form>
  );
}
