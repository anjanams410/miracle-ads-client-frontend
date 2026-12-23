"use client";
import { useEffect, useRef } from "react";

const SEEN_SHARE = 0.5;

/** Counts one impression when half the banner has been on screen. Totals only: no cookie, no user id. */
export function BannerSeen({ url, children }: { url: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fetch(url, { method: "POST", keepalive: true }).catch(() => {});
    }, { threshold: SEEN_SHARE });
    io.observe(el);
    return () => io.disconnect();
  }, [url]);
  return <div ref={ref}>{children}</div>;
}
