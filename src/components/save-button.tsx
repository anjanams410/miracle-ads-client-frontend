"use client";
import { useState } from "react";
import { useSaved } from "@/lib/saved";
import { Bookmark } from "./icons";
import { useLang } from "./providers";

/** Bookmark toggle for one ad. `icon`: round button over cards. `full`: labelled button on the ad page. */
export function SaveButton({ id, variant = "icon", className = "" }: { id: number; variant?: "icon" | "full"; className?: string }) {
  const { t } = useLang();
  const { isSaved, toggle } = useSaved();
  const [error, setError] = useState(false);
  const saved = isSaved(id);
  const label = saved ? t.removeSaved : t.saveAd;

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setError(false);
    try { await toggle(id); } catch { setError(true); }
  }

  const heart = <Bookmark className={`transition ${saved ? "scale-110 fill-current" : ""}`} />;

  if (variant === "full") {
    return (
      <span className={className}>
        <button type="button" onClick={onClick} aria-pressed={saved}
                className={`flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold transition ${
                  saved ? "border-brand-2/40 bg-brand-soft text-brand dark:text-link" : "border-line bg-surface text-ink hover:border-brand-2/50 hover:text-link"}`}>
          <span className="text-lg">{heart}</span>{saved ? t.savedAd : t.saveAd}
        </button>
        {error && <span role="alert" className="mt-1 block text-xs text-danger">{t.saveFailed}</span>}
      </span>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={saved} aria-label={label} title={error ? t.saveFailed : label}
            className={`flex h-9 w-9 items-center justify-center rounded-full border text-lg shadow-sm backdrop-blur transition ${
              saved ? "border-brand/20 bg-brand text-white" : "border-line bg-white/95 text-[#5a6684] hover:border-brand-2/50 hover:text-brand"} ${className}`}>
      {heart}
    </button>
  );
}
