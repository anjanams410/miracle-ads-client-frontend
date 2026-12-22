"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "@/components/icons";
import { BackButton } from "@/components/ui";
import { use, useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { ApiError, api, type Listing } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";

type Pkg = { id: number; kind: "top" | "bump"; name_en: string; name_si: string; days: number; price_lkr: number };

export default function PromotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, lang } = useLang();
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<{ packages: Pkg[]; bank_details: string } | null>(null);
  const [ad, setAd] = useState<Listing | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [pkg, setPkg] = useState<number | null>(null);
  const [reference, setReference] = useState("");
  const [slip, setSlip] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=/promote/${id}`);
  }, [ready, user, router, id]);

  useEffect(() => {
    if (!token) return;
    api<{ packages: Pkg[]; bank_details: string }>("/promotions/packages").then(setData).catch((e) => {
      if (e instanceof ApiError && e.status === 404) setUnavailable(true);
      else setError(e.message);
    });
    api<Listing>(`/listings/${id}`, { token }).then(setAd).catch((e) => setError(e.message));
  }, [token, id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pkg || !slip) return;
    setBusy(true); setError("");
    const fd = new FormData();
    fd.append("package_id", String(pkg));
    fd.append("reference", reference);
    fd.append("slip", slip);
    try {
      await api(`/listings/${id}/promotions`, { method: "POST", body: fd, token });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!ready || !user) return null;
  if (unavailable) return <p className="rounded-lg border border-line bg-surface p-6 text-center text-faint">{t.notAvailable}</p>;
  if (done) return (
    <div className="mx-auto max-w-lg space-y-3 rounded-lg border border-line bg-surface p-6 text-center">
      <Check className="mx-auto text-4xl text-ok" />
      <p>{t.paymentSent}</p>
      <Link href="/payments" className="text-link hover:underline">{t.myPayments} →</Link>
    </div>
  );

  const card = "card space-y-3 p-5";
  return (
    <form onSubmit={submit} className="mx-auto max-w-lg space-y-4">
      <BackButton fallback="/my-ads" />
      <h1 className="text-2xl font-bold">{t.promoteAd}</h1>
      {ad && <p className="text-sm text-faint">{ad.title}</p>}

      <section className={card}>
        <h2 className="font-semibold">{t.choosePackage}</h2>
        {data?.packages.map((p) => (
          <label key={p.id} className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${pkg === p.id ? "border-brand ring-1 ring-brand" : "border-line"}`}>
            <input type="radio" name="pkg" checked={pkg === p.id} onChange={() => setPkg(p.id)} />
            <span className="flex-1">
              <span className="font-semibold">{lang === "si" ? p.name_si : p.name_en}</span>
              <span className="block text-xs text-faint">
                {p.kind === "top" ? `${t.topAdDesc} · ${p.days} ${t.days}` : t.bumpDesc}
              </span>
            </span>
            <span className="font-bold text-link">{formatPrice(p.price_lkr)}</span>
          </label>
        ))}
      </section>

      <section className={card}>
        <h2 className="font-semibold">{t.payByBank}</h2>
        <p className="whitespace-pre-line rounded-md bg-muted p-3 font-mono text-sm">{data?.bank_details || "—"}</p>
        <label className="block text-sm">{t.reference}
          <input value={reference} onChange={(e) => setReference(e.target.value)} maxLength={80}
                 className="field mt-1" />
        </label>
      </section>

      <section className={card}>
        <h2 className="font-semibold">{t.uploadSlip}</h2>
        <p className="text-xs text-faint">{t.slipHelp}</p>
        <input type="file" required accept="image/jpeg,image/png,image/webp,application/pdf"
               onChange={(e) => setSlip(e.target.files?.[0] || null)} className="text-sm" />
      </section>

      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy || !pkg || !slip} className="btn-primary w-full py-3 text-base">
        {busy ? t.posting : t.submitPayment}
      </button>
    </form>
  );
}
