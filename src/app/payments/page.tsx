"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { BackButton } from "@/components/ui";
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
  const style = { pending: "bg-accent text-[#141c33]", confirmed: "bg-ok text-white", rejected: "bg-danger text-white" };

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <BackButton fallback="/my-ads" />
      <h1 className="text-2xl font-bold">{t.myPayments}</h1>
      {rows.map((p) => (
        <div key={p.id} className="card p-4 text-sm">
          <div className="flex items-start gap-2">
            <span className="flex-1 font-semibold">{p.package_name} · {p.listing_title}</span>
            <span className={`rounded px-2 py-0.5 text-xs ${style[p.status]}`}>{label[p.status]}</span>
          </div>
          <p className="text-faint">{formatPrice(p.amount_lkr)} · {new Date(p.created_at).toLocaleDateString("en-GB")}</p>
          {p.reject_reason && <p className="text-danger">{p.reject_reason}</p>}
          {p.receipt_no && <Link href={`/receipt/${p.id}`} className="text-link hover:underline">{t.receipt} {p.receipt_no} →</Link>}
        </div>
      ))}
    </div>
  );
}
