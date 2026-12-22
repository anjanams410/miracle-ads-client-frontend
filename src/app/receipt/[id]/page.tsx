"use client";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { Printer } from "@/components/icons";
import { useLang } from "@/components/providers";
import { BackButton } from "@/components/ui";
import { api, type MyPayment } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";

const SITE = process.env.NEXT_PUBLIC_SITE_NAME || "Miracle Ads";

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useLang();
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const [p, setP] = useState<MyPayment | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=/receipt/${id}`);
    if (token) api<MyPayment>(`/me/payments/${id}`, { token }).then(setP).catch((e) => setError(e.message));
  }, [ready, user, token, id, router]);

  if (error) return <p className="text-danger">{error}</p>;
  if (!p || !p.receipt_no) return null;
  const row = "flex justify-between border-b border-line py-2";

  return (
    <div className="mx-auto max-w-md space-y-3">
    <BackButton fallback="/payments" className="print:hidden" />
    <div className="card space-y-4 p-6 print:border-0 print:shadow-none">
      <header className="text-center">
        <p className="text-lg font-bold">{SITE}</p>
        <p className="text-sm text-faint">{t.receipt}</p>
      </header>
      <div className="text-sm">
        <p className={row}><span className="text-faint">{t.receiptNo}</span><b>{p.receipt_no}</b></p>
        <p className={row}><span className="text-faint">{t.paidOn}</span>{p.decided_at && new Date(p.decided_at).toLocaleString("en-GB")}</p>
        <p className={row}><span className="text-faint">{t.name}</span>{p.buyer_name}</p>
        <p className={row}><span className="text-faint">Package</span>{p.package_name}</p>
        <p className={row}><span className="text-faint">Ad</span><span className="max-w-[60%] truncate">#{p.listing_id} {p.listing_title}</span></p>
        <p className={row}><span className="text-faint">Method</span>Bank transfer{p.reference ? ` (${p.reference})` : ""}</p>
        <p className="flex justify-between py-3 text-base"><span className="font-semibold">{t.amount}</span><b>{formatPrice(p.amount_lkr)}</b></p>
      </div>
      <button onClick={() => window.print()} className="btn-secondary w-full print:hidden"><Printer /> {t.print}</button>
    </div>
    </div>
  );
}
