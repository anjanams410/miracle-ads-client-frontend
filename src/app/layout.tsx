import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Sinhala } from "next/font/google";
import { Header } from "@/components/header";
import { Providers } from "@/components/providers";
import { getDict } from "@/lib/server";
import "./globals.css";

const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["400", "600", "700"], display: "swap", variable: "--font-si" });
const latin = Noto_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap", variable: "--font-latin" });

const SITE = process.env.NEXT_PUBLIC_SITE_NAME || "Miracle Ads";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: `${SITE} – Jobs, Vehicles & Property in Sri Lanka`, template: `%s | ${SITE}` },
  description: "Find jobs, buy and sell vehicles, land, houses and apartments across Sri Lanka.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getDict();
  return (
    <html lang={lang}>
      <body className={`${latin.variable} ${sinhala.variable} min-h-screen antialiased`}>
        <Providers lang={lang}>
          <Header siteName={SITE} />
          <main className="mx-auto max-w-6xl px-4 py-5">{children}</main>
          <footer className="mt-10 border-t border-line py-6 text-center text-xs text-faint">
            © {new Date().getFullYear()} {SITE} · {t.siteTagline}
          </footer>
        </Providers>
      </body>
    </html>
  );
}
