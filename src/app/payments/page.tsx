"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { ChevronRight, Receipt } from "@/components/icons";
import { EmptyState, PageHeader } from "@/components/page-ui";
import { ApiError, api, type MyPayment } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";


export default function PaymentsPage() {
  const { t } = useLang();
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const [rows, setRows] = useState<MyPayment[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/payments");
    if (token) api<MyPayment[]>("/me/payments", { token }).then(setRows).catch((e) => {
      if (e instanceof ApiError && e.status === 404) setUnavailable(true);
    });
  }, [ready, user, token, router]);

  if (unavailable) return <p className="rounded-lg border border-line bg-surface p-6 text-center text-faint">{t.notAvailable}</p>;
  if (!rows) return null;
  const label = { pending: t.paymentPending, confirmed: t.paymentConfirmed, rejected: t.paymentRejected };
  const style = { pending: "bg-accent/15 text-ink ring-1 ring-accent/50", confirmed: "bg-ok/10 text-ok ring-1 ring-ok/30", rejected: "bg-danger/10 text-danger ring-1 ring-danger/30" };

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <PageHeader icon={<Receipt />} title={t.myPayments} back="/my-ads" />
      {rows.length === 0 && <EmptyState icon={<Receipt />} title={t.myPayments} text={t.notAvailable} />}
      {rows.map((p) => (
        <div key={p.id} className="card flex gap-3 p-4 text-sm">
          <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-lg text-brand dark:text-link"><Receipt /></span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-start gap-2">
              <span className="flex-1 font-semibold">{p.package_name} · {p.listing_title}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style[p.status]}`}>{label[p.status]}</span>
            </div>
            <p className="text-faint"><span className="font-semibold text-ink">{formatPrice(p.amount_lkr)}</span> · {new Date(p.created_at).toLocaleDateString("en-GB")}</p>
            {p.reject_reason && <p className="rounded-md bg-danger/10 px-2 py-1 text-xs text-danger">{p.reject_reason}</p>}
            {p.receipt_no && <Link href={`/receipt/${p.id}`} className="inline-flex items-center gap-1 font-medium text-link hover:underline">{t.receipt} {p.receipt_no} <ChevronRight /></Link>}
          </div>
        </div>
      ))}
    </div>
  );
}
