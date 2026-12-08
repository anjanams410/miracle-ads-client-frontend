"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useLang } from "./providers";

export function Gallery({ images, title }: { images: { id: number; url: string }[]; title: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return null;
  return (
    <div>
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i].url} alt={title} className="max-h-full max-w-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {images.map((img, n) => (
            <button key={img.id} onClick={() => setI(n)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded border-2 ${n === i ? "border-brand" : "border-transparent"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContactBox({ phone, title }: { phone: string; title: string }) {
  const { t } = useLang();
  const [shown, setShown] = useState(false);
  const local = "0" + phone.replace(/^\+94/, "");
  const masked = local.slice(0, 3) + " XXX XXXX";
  const wa = `https://wa.me/${phone.replace("+", "")}?text=${encodeURIComponent(title)}`;
  return (
    <div className="space-y-2">
      {shown ? (
        <a href={`tel:${phone}`} className="block rounded-md bg-brand py-2.5 text-center text-lg font-bold text-white">
          📞 {local.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}
        </a>
      ) : (
        <button onClick={() => setShown(true)} className="w-full rounded-md bg-brand py-2.5 font-semibold text-white">
          📞 {masked} · {t.showNumber}
        </button>
      )}
      <a href={wa} target="_blank" rel="noopener noreferrer"
         className="block rounded-md border border-ok py-2 text-center font-semibold text-ok">
        {t.whatsapp}
      </a>
    </div>
  );
}

const REASONS = ["scam", "wrong-category", "duplicate", "offensive", "sold", "other"] as const;

export function ReportButton({ id }: { id: number }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("scam");
  const [details, setDetails] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");

  async function send() {
    try {
      await api(`/listings/${id}/report`, { method: "POST", body: JSON.stringify({ reason, details: details || null }) });
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") return <p className="text-sm text-ok">{t.reportSent}</p>;
  if (!open)
    return <button onClick={() => setOpen(true)} className="text-sm text-danger hover:underline">⚑ {t.report}</button>;
  return (
    <div className="space-y-2 rounded-md border border-line p-3 text-sm">
      <select value={reason} onChange={(e) => setReason(e.target.value)}
              className="w-full rounded border border-line bg-surface px-2 py-1.5">
        {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} rows={2}
                className="w-full rounded border border-line bg-surface px-2 py-1.5" />
      <button onClick={send} className="rounded bg-danger px-3 py-1.5 font-semibold text-white">{t.submit}</button>
      {state === "error" && <span className="ml-2 text-danger">!</span>}
    </div>
  );
}
