import type { Metadata } from "next";

// The reset link carries a token in its URL: keep the page out of search engines and never send it as a referrer.
export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function ResetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
