"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { Chat, Flag, Phone } from "./icons";
import { useLang } from "./providers";

export function Gallery({ images, title }: { images: { id: number; url: string }[]; title: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return null;
  return (
    <div>
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-line bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i].url} alt={title} className="max-h-full max-w-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {images.map((img, n) => (
            <button key={img.id} onClick={() => setI(n)}
                    aria-label={`${n + 1} / ${images.length}`} aria-current={n === i || undefined}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${n === i ? "border-brand-2" : "border-transparent opacity-80 hover:opacity-100"}`}>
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
        <a href={`tel:${phone}`} className="btn-primary w-full py-3 text-lg">
          <Phone /> {local.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}
        </a>
      ) : (
        <button onClick={() => setShown(true)} className="btn-primary w-full py-3">
          <Phone /> {masked} · {t.showNumber}
        </button>
      )}
      <a href={wa} target="_blank" rel="noopener noreferrer"
         className="flex items-center justify-center gap-2 rounded-lg border border-ok py-2.5 font-semibold text-ok transition hover:bg-ok/10">
        <Chat /> {t.whatsapp}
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
    return <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-sm text-danger hover:underline"><Flag />{t.report}</button>;
  return (
    <div className="card space-y-2 p-3 text-sm">
      <select value={reason} onChange={(e) => setReason(e.target.value)}
              className="field">
        {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} rows={2}
                className="field" />
      <button onClick={send} className="rounded-lg bg-danger px-4 py-2 font-semibold text-white">{t.submit}</button>
      {state === "error" && <span className="ml-2 text-danger">!</span>}
    </div>
  );
}
