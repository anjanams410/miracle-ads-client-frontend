"use client";
import { useEffect, useRef, useState } from "react";
import { Chat, Check, Facebook, LinkIcon, Mail, Send, Share } from "./icons";
import { useLang } from "./providers";

const COPIED_MS = 2500;

/**
 * MA-404: one "Share" button. On phones (and browsers that support it) it opens the system share sheet,
 * so people can pick any app they have: WhatsApp, Viber, Messenger, Telegram, email... Elsewhere it opens a
 * small menu with the common apps and "copy link".
 */
export function ShareButton({ url, title }: { url: string; title: string }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const text = `${t.shareText} ${title}`;

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(id);
  }, [copied]);

  // close the menu on a click outside it or on Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // they closed the share sheet
      }
    }
    setOpen((v) => !v);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(t.copyLink, url); // old browsers / plain http: let them copy by hand
    }
  }

  const u = encodeURIComponent(url);
  const apps = [
    { label: t.whatsapp, Icon: Chat, href: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}` },
    { label: t.shareFacebook, Icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: t.shareTelegram, Icon: Send, href: `https://t.me/share/url?url=${u}&text=${encodeURIComponent(text)}` },
    { label: t.shareEmail, Icon: Mail, href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n${url}`)}` },
  ];
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted";

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={share} aria-expanded={open} aria-haspopup="menu"
              className="btn-secondary w-full py-2.5">
        <Share /> {t.shareTitle}
      </button>
      {open && (
        <div role="menu" aria-label={t.shareVia}
             className="absolute inset-x-0 top-full z-30 mt-1.5 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
          {apps.map(({ label, Icon, href }) => (
            <a key={label} role="menuitem" href={href} target="_blank" rel="noopener noreferrer" className={item}
               onClick={() => setOpen(false)}>
              <Icon className="text-lg text-faint" />{label}
            </a>
          ))}
          <button type="button" role="menuitem" onClick={copy} aria-live="polite" className={`${item} border-t border-line`}>
            {copied ? <><Check className="text-lg text-ok" />{t.linkCopied}</> : <><LinkIcon className="text-lg text-faint" />{t.copyLink}</>}
          </button>
        </div>
      )}
    </div>
  );
}
