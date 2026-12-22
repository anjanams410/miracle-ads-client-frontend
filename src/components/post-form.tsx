"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api, type Category, type District, type Field, type Listing } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { pick } from "@/lib/i18n";
import { isValidPhone, normalizePhone } from "@/lib/validation";
import { Briefcase, Camera, Car, Check, ChevronLeft, ChevronRight, HomeIcon, MapPin, Phone, Plus, Star, XIcon } from "./icons";
import { SuccessTick } from "./illustrations";
import { SectionCard } from "./page-ui";
import { useLang } from "./providers";
import { BackButton, CitySelect, PhoneInput } from "./ui";
import { catStyle } from "@/lib/category-style";

const CAT_ICON: Record<string, (p: React.SVGProps<SVGSVGElement>) => React.ReactElement> = {
  jobs: Briefcase, vehicles: Car, property: HomeIcon,
};
const MAX_PHOTOS = 8;
const DESC_MAX = 5000;
const TITLE_MAX = 120;

/** 1 Category → 2 Details → 3 Photos, so people always know where they are. */
function Stepper({ step, labels }: { step: number; labels: string[] }) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Progress">
      {labels.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const on = n === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={on ? "step" : undefined}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              done ? "bg-ok text-white" : on ? "bg-brand text-white ring-4 ring-brand/15" : "bg-muted text-faint"}`}>
              {done ? <Check /> : n}
            </span>
            <span className={`hidden font-medium sm:inline ${on ? "text-ink" : "text-faint"}`}>{label}</span>
            {n < labels.length && <span aria-hidden className={`h-0.5 flex-1 rounded-full ${done ? "bg-ok" : "bg-line"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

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
  const [showErrors, setShowErrors] = useState(false);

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
    if (form.contact_phone && !isValidPhone(form.contact_phone)) {
      setShowErrors(true);
      document.getElementById("contact-phone")?.focus();
      return;
    }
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
      district: form.district, city: form.city.trim() || null,
      contact_phone: form.contact_phone ? normalizePhone(form.contact_phone) : null, attributes,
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

  const input = "field mt-1";
  const setAttr = (k: string, v: string) => setForm({ ...form, attributes: { ...form.attributes, [k]: v } });

  if (!ready || !user) return null;
  const mustVerify = !user.phone || /verify your phone/i.test(error);
  const steps = [t.stepShort1, t.stepShort2, t.stepShort3];
  const top = (title: string, back: React.ReactNode) => (
    <div className="space-y-4">
      {back}
      <div className="card space-y-4 p-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title.replace(/^\d\.\s*/, "")}</h1>
          <p className="mt-0.5 text-sm text-faint">{t.postHelp}</p>
        </div>
        <Stepper step={step} labels={steps} />
      </div>
    </div>
  );
  const verifyBanner = mustVerify && (
    <p role="status" className="rounded-lg border border-accent/50 bg-accent/10 p-3 text-sm">
      {t.verifyToPost} <Link href="/account#phone" className="font-semibold text-link hover:underline">{t.verifyNow}</Link>
    </p>
  );

  if (step === 1) {
    return (
      <div className="space-y-4">
        {top(t.step1, <BackButton fallback="/" />)}
        {verifyBanner}
        {categories.map((c) => {
          const Icon = CAT_ICON[c.slug] ?? Briefcase;
          return (
            <section key={c.slug} className="card overflow-hidden">
              <h2 className="flex items-center gap-3 border-b border-line px-5 py-4 font-semibold">
                <span aria-hidden className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${catStyle(c.slug).soft} ${catStyle(c.slug).text}`}><Icon /></span>
                {pick(c.label, lang)}
              </h2>
              <div className="grid gap-2 p-4 sm:grid-cols-2">
                {c.subcategories.map((sc) => (
                  <button key={sc.slug} type="button"
                          onClick={() => { setForm({ ...EMPTY, category: c.slug, subcategory: sc.slug }); setStep(2); }}
                          className="group flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3 text-left text-sm font-medium transition hover:border-brand-2 hover:bg-brand-soft hover:text-link">
                    {pick(sc.label, lang)}
                    <ChevronRight className="text-faint transition group-hover:translate-x-0.5 group-hover:text-link" />
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  if (step === 3 && ad) {
    return (
      <div className="space-y-4">
        {top(t.step3, null)}
        <div role="status" className="flex items-center gap-4 rounded-xl border border-ok/30 bg-ok/10 p-4 text-sm">
          <SuccessTick className="shrink-0" />
          <p>{office && !office.open_now ? `${t.postedPendingClosed} (${office[lang]}).` : t.postedPending}</p>
        </div>
        <SectionCard icon={<Camera />} title={`${t.stepShort3} (${ad.images.length}/${MAX_PHOTOS})`} description={t.photoTips}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ad.images.map((img, n) => (
              <li key={img.id} className={`group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted ${n === 0 ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : "ring-1 ring-line"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.thumb_url} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => removeImage(img.id)} aria-label={t.delete}
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-danger"><XIcon /></button>
                {n === 0 ? (
                  <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-bold text-[#141c33]"><Star />{t.cover}</span>
                ) : (
                  <button type="button" onClick={() => moveImage(n, 0)} className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] text-white hover:bg-black/80"><Star />{t.makeCover}</button>
                )}
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                  <button type="button" onClick={() => moveImage(n, n - 1)} disabled={n === 0} aria-label={t.moveLeft}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white disabled:invisible"><ChevronLeft /></button>
                  <button type="button" onClick={() => moveImage(n, n + 1)} disabled={n === ad.images.length - 1} aria-label={t.moveRight}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white disabled:invisible"><ChevronRight /></button>
                </div>
              </li>
            ))}
            {ad.images.length < MAX_PHOTOS && (
              <li className={ad.images.length === 0 ? "col-span-2 sm:col-span-4" : ""}>
                <label className="flex h-full min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-muted/40 p-4 text-center text-sm text-faint transition hover:border-brand-2 hover:bg-brand-soft hover:text-link">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-xl shadow-sm">{busy ? <Camera /> : <Plus />}</span>
                  {busy ? t.posting : t.addPhotos}
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
                         disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
                </label>
              </li>
            )}
          </ul>
        </SectionCard>
        {verifyBanner}
        {error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
        <button type="button" onClick={() => router.replace("/my-ads")} className="btn-primary w-full py-3 text-base">
          <Check />{t.done}
        </button>
      </div>
    );
  }

  const lbl = "block text-sm font-medium";
  const sub = cat?.subcategories.find((x) => x.slug === form.subcategory);
  const CatIcon = CAT_ICON[form.category] ?? Briefcase;
  return (
    <form onSubmit={save} className="space-y-4">
      {top(t.step2, ad ? <BackButton fallback="/my-ads" /> : (
        <button type="button" onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 rounded-full py-1 pl-1.5 pr-3 text-sm font-medium text-faint transition hover:bg-brand-soft hover:text-link">
          <ChevronLeft className="text-lg" />{t.back}
        </button>
      ))}
      <div className="flex items-center gap-3 rounded-xl border border-brand-2/20 bg-brand-soft px-4 py-3 text-sm">
        <CatIcon className={`shrink-0 text-lg ${catStyle(form.category).text}`} />
        <span className="min-w-0 flex-1 truncate font-medium">{pick(cat?.label, lang)} › {pick(sub?.label, lang)}</span>
        {!ad && <button type="button" onClick={() => setStep(1)} className="shrink-0 font-semibold text-link hover:underline">{t.edit}</button>}
      </div>

      <SectionCard title={t.secAbout} description={t.secAboutHelp}>
        <label className={lbl}>{t.title} <span className="text-danger">*</span>
          <input className={input} required minLength={5} maxLength={TITLE_MAX} value={form.title} placeholder={t.titleHint}
                 onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <span className="mt-1 block text-right text-xs font-normal text-faint">{t.charsLeft.replace("{n}", String(TITLE_MAX - form.title.length))}</span>
        </label>
        {fields.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className={lbl}>
                {pick(f.label, lang)}{f.required && <span className="text-danger"> *</span>}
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
        )}
        <label className={lbl}>{t.description} <span className="text-danger">*</span>
          <textarea className={input} required minLength={20} maxLength={DESC_MAX} rows={7} value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <span className="mt-1 block text-right text-xs font-normal text-faint">{t.charsLeft.replace("{n}", String(DESC_MAX - form.description.length))}</span>
        </label>
      </SectionCard>

      <SectionCard icon={<MapPin />} title={t.secPriceLocation}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={lbl}>{pick(cat?.price_label, lang) || t.price}
            <span className="relative mt-1 block">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-faint">Rs</span>
              <input className="field pl-10" inputMode="numeric" value={form.price}
                     onChange={(e) => setForm({ ...form, price: e.target.value.replace(/\D/g, "") })} />
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-lg border border-line px-3 py-2.5 text-sm transition hover:border-brand-2/50">
            <input type="checkbox" className="h-4 w-4 accent-[var(--brand)]" checked={form.price_negotiable}
                   onChange={(e) => setForm({ ...form, price_negotiable: e.target.checked })} />
            {t.negotiable}
          </label>
          <label className={lbl}>{t.district} <span className="text-danger">*</span>
            <select className={input} required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, city: "" })}>
              <option value="">{t.choose}</option>
              {districts.map((d) => <option key={d.slug} value={d.slug}>{pick(d.label, lang)}</option>)}
            </select>
          </label>
          <label className={lbl}>{t.city}
            <span className="mt-1 block">
              <CitySelect key={form.district} district={form.district} value={form.city} allowOther
                          onChange={(city) => setForm((f) => ({ ...f, city }))} />
            </span>
          </label>
        </div>
      </SectionCard>

      <SectionCard icon={<Phone />} title={t.secContact}>
        <label className={lbl}>{t.contactPhone}
          <span className="mt-1 block">
            <PhoneInput id="contact-phone" value={form.contact_phone} showError={showErrors}
                        onChange={(contact_phone) => setForm({ ...form, contact_phone })} />
          </span>
        </label>
      </SectionCard>

      {verifyBanner}
      {error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      <button disabled={busy} onClick={() => setShowErrors(true)} className="btn-primary w-full py-3 text-base">
        {busy ? t.posting : <>{t.continueToPhotos}<ChevronRight /></>}
      </button>
    </form>
  );
}
