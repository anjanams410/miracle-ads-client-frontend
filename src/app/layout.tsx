import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Sans_Sinhala } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header, type NavCategory } from "@/components/header";
import { Providers } from "@/components/providers";
import { NavTracker } from "@/components/ui";
import { getCategories } from "@/lib/api";
import { getDict } from "@/lib/server";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import "./globals.css";

const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-si" });
const latin = Noto_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-latin" });

const SITE = process.env.NEXT_PUBLIC_SITE_NAME || "Miracle Ads";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: `${SITE} – Jobs, Vehicles & Property in Sri Lanka`, template: `%s | ${SITE}` },
  description: "Find jobs, buy and sell vehicles, land, houses and apartments across Sri Lanka.",
  // link previews for every page that has no picture of its own (ad pages set their own)
  openGraph: { type: "website", siteName: SITE, images: [{ ...DEFAULT_OG_IMAGE, alt: SITE }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#141c31" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getDict();
  // header/footer category links; the shell must still render if the API is briefly down
  const nav: NavCategory[] = await getCategories()
    .then((cs) => cs.map(({ slug, label }) => ({ slug, label })))
    .catch(() => []);
  return (
    <html lang={lang}>
      <body className={`${latin.variable} ${sinhala.variable} flex min-h-screen flex-col antialiased`}>
        <Providers lang={lang}>
          <NavTracker />
          <Header siteName={SITE} />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
          <Footer siteName={SITE} categories={nav} lang={lang} t={t} />
        </Providers>
      </body>
    </html>
  );
}
