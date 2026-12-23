"use client";
import { usePathname } from "next/navigation";

/** The footer's "Post your ad" band, hidden where people are already posting an ad. */
export function FooterCta({ children }: { children: React.ReactNode }) {
  return usePathname()?.startsWith("/post") ? null : <>{children}</>;
}
