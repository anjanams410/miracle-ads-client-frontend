"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api, type Category, type District, type Field, type Listing } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { pick } from "@/lib/i18n";
import { useLang } from "./providers";

type Form = {
  category: string; subcategory: string; title: string; description: string; price: string;
  price_negotiable: boolean; district: string; city: string; contact_phone: string;
  attributes: Record<string, string>;
};

const EMPTY: Form = {
  category: "", subcategory: "", title: "", description: "", price: "", price_negotiable: false,
  district: "", city: "", contact_phone: "", attributes: {},
};

function applies(f: Field, sub: string) {
  if (f.only_in && !f.only_in.includes(sub)) return false;
  if (f.not_in && f.not_in.includes(sub)) return false;
  return true;
}

export function PostForm({ categories, districts }: { categories: Category[]; districts: District[] }) {
  const { t, lang } = useLang();
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const [form, setForm] = useState<Form>(EMPTY);
  const [ad, setAd] = useState<Listing | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [office, setOffice] = useState<{ open_now: boolean; en: string; si: string } | null>(null);

  useEffect(() => {
    api<{ open_now: boolean; en: string; si: string }>("/meta/office-hours").then(setOffice).catch(() => {});
  }, []);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent("/post" + (editId ? `?edit=${editId}` : ""))}`);
  }, [ready, user, router, editId]);

  useEffect(() => {
    if (!editId || !token) return;
    api<Listing>(`/listings/${editId}`, { token }).then((l) => {
      setAd(l);
      setForm({
        category: l.category, subcategory: l.subcategory, title: l.title, description: l.description,
        price: l.price?.toString() ?? "", price_negotiable: l.price_negotiable, district: l.district,
        city: l.city ?? "", contact_phone: "0" + l.contact_phone.replace(/^\+94/, ""),
        attributes: Object.fromEntries(Object.entries(l.attributes).map(([k, v]) => [k, String(v)])),
      });
      setStep(2);
    }).catch((e) => setError(e.message));
  }, [editId, token]);

  const cat = categories.find((c) => c.slug === form.category);
  const fields = useMemo(() => (cat ? cat.fields.filter((f) => applies(f, form.subcategory)) : []), [cat, form.subcategory]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const attributes: Record<string, string | number> = {};
    for (const f of fields) {
      const v = form.attributes[f.key];
      if (v !== undefined && v !== "") attributes[f.key] = f.type === "int" ? Number(v) : v;
    }
    const body = {
      category: form.category, subcategory: form.subcategory, title: form.title, description: form.description,
      price: form.price ? Number(form.price) : null, price_negotiable: form.price_negotiable,
      district: form.district, city: form.city || null, contact_phone: form.contact_phone || null, attributes,
    };
    try {
      const saved = await api<Listing>(ad ? `/listings/${ad.id}` : "/listings", {
        method: ad ? "PUT" : "POST", body: JSON.stringify(body), token,
      });
      setAd(saved);
      setStep(3);
      window.scrollTo(0, 0);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function upload(files: FileList | null) {
    if (!files || !ad) return;
    setBusy(true);
    setError("");
    let current = ad;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        current = await api<Listing>(`/listings/${ad.id}/images`, { method: "POST", body: fd, token });
        setAd(current);
      } catch (err) {
        setError(`${file.name}: ${(err as Error).message}`);
        break;
      }
    }
    setBusy(false);
  }

  async function removeImage(id: number) {
    if (!ad) return;
    setAd(await api<Listing>(`/listings/${ad.id}/images/${id}`, { method: "DELETE", token }));
  }

  async function moveImage(from: number, to: number) {
    if (!ad || to < 0 || to >= ad.images.length) return;
    const ids = ad.images.map((i) => i.id);
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    try {
      setAd(await api<Listing>(`/listings/${ad.id}/images/order`, { method: "PUT", token, body: JSON.stringify({ ids }) }));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const input = "w-full rounded-md border border-line bg-surface px-3 py-2";
  const setAttr = (k: string, v: string) => setForm({ ...form, attributes: { ...form.attributes, [k]: v } });

  if (!ready || !user) return null;
  const mustVerify = !user.phone || /verify your phone/i.test(error);
  const verifyBanner = mustVerify && (
    <p className="rounded-md border border-warn bg-muted p-3 text-sm">
      {t.verifyToPost} <Link href="/account#phone" className="font-semibold text-brand hover:underline">{t.verifyNow}</Link>
    </p>
  );

  if (step === 1) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">{t.step1}</h1>
        {verifyBanner}
        {categories.map((c) => (
          <section key={c.slug} className="rounded-lg border border-line bg-surface p-4">
            <h2 className="mb-2 font-semibold">{pick(c.label, lang)}</h2>
            <div className="flex flex-wrap gap-2">
              {c.subcategories.map((s) => (
                <button key={s.slug}
                        onClick={() => { setForm({ ...EMPTY, category: c.slug, subcategory: s.slug }); setStep(2); }}
                        className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-brand hover:text-brand">
                  {pick(s.label, lang)}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  if (step === 3 && ad) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">{t.step3}</h1>
        <p className="rounded-md bg-muted p-3 text-sm">
          {office && !office.open_now ? `${t.postedPendingClosed} (${office[lang]}).` : t.postedPending}
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {ad.images.map((img, n) => (
            <div key={img.id} className={`relative aspect-[4/3] overflow-hidden rounded-md bg-muted ${n === 0 ? "ring-2 ring-accent" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.thumb_url} alt="" className="h-full w-full object-cover" />
              <button onClick={() => removeImage(img.id)} aria-label={t.delete}
                      className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-white">×</button>
              {n === 0 ? (
                <span className="absolute left-1 top-1 rounded bg-accent px-1.5 text-[10px] font-bold text-ink">★ {t.cover}</span>
              ) : (
                <button onClick={() => moveImage(n, 0)} className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[10px] text-white">★ {t.makeCover}</button>
              )}
              <div className="absolute bottom-1 left-1 right-1 flex justify-between">
                <button onClick={() => moveImage(n, n - 1)} disabled={n === 0} aria-label="Move left"
                        className="rounded bg-black/60 px-2 text-white disabled:opacity-0">◀</button>
                <button onClick={() => moveImage(n, n + 1)} disabled={n === ad.images.length - 1} aria-label="Move right"
                        className="rounded bg-black/60 px-2 text-white disabled:opacity-0">▶</button>
              </div>
            </div>
          ))}
        </div>
        {ad.images.length < 8 && (
          <label className="block cursor-pointer rounded-lg border-2 border-dashed border-line p-6 text-center text-sm text-faint hover:border-brand">
            {busy ? t.posting : `📷 ${t.addPhotos}`}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
                   disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          </label>
        )}
        {verifyBanner}
        {error && <p className="text-sm text-danger">{error}</p>}
        <button onClick={() => router.push("/my-ads")} className="w-full rounded-md bg-brand py-2.5 font-semibold text-white">
          {t.done}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <h1 className="text-xl font-bold">{t.step2}</h1>
      <p className="text-sm text-faint">
        {pick(cat?.label, lang)} › {pick(cat?.subcategories.find((s) => s.slug === form.subcategory)?.label, lang)}{" "}
        {!ad && <button type="button" onClick={() => setStep(1)} className="ml-2 text-brand hover:underline">{t.edit}</button>}
      </p>
      <div className="space-y-3 rounded-lg border border-line bg-surface p-4">
        <label className="block text-sm">{t.title} *
          <input className={input} required minLength={5} maxLength={120} value={form.title}
                 onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <label key={f.key} className="block text-sm">
              {pick(f.label, lang)}{f.required ? " *" : ""}
              {f.type === "select" ? (
                <select className={input} required={f.required} value={form.attributes[f.key] || ""}
                        onChange={(e) => setAttr(f.key, e.target.value)}>
                  <option value="">{t.choose}</option>
                  {f.options?.map((o) => <option key={o.value} value={o.value}>{pick(o.label, lang)}</option>)}
                </select>
              ) : (
                <input className={input} required={f.required}
                       type={f.type === "date" ? "date" : "text"} inputMode={f.type === "int" ? "numeric" : undefined}
                       value={form.attributes[f.key] || ""}
                       onChange={(e) => setAttr(f.key, f.type === "int" ? e.target.value.replace(/\D/g, "") : e.target.value)} />
              )}
            </label>
          ))}
        </div>
        <label className="block text-sm">{t.description} *
          <textarea className={input} required minLength={20} maxLength={5000} rows={6} value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">{pick(cat?.price_label, lang) || t.price}
            <input className={input} inputMode="numeric" value={form.price}
                   onChange={(e) => setForm({ ...form, price: e.target.value.replace(/\D/g, "") })} />
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" checked={form.price_negotiable}
                   onChange={(e) => setForm({ ...form, price_negotiable: e.target.checked })} />
            {t.negotiable}
          </label>
          <label className="block text-sm">{t.district} *
            <select className={input} required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
              <option value="">{t.choose}</option>
              {districts.map((d) => <option key={d.slug} value={d.slug}>{pick(d.label, lang)}</option>)}
            </select>
          </label>
          <label className="block text-sm">{t.city}
            <input className={input} maxLength={60} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </label>
        </div>
        <label className="block text-sm">{t.contactPhone}
          <input className={input} inputMode="tel" placeholder="07XXXXXXXX" value={form.contact_phone}
                 onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} />
        </label>
      </div>
      {verifyBanner}
      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className="w-full rounded-md bg-brand py-2.5 font-semibold text-white disabled:opacity-60">
        {busy ? t.posting : t.continueToPhotos}
      </button>
    </form>
  );
}
