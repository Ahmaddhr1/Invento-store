import { Newsreader, Instrument_Sans, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { getCatalog } from "@/lib/api";
import { dirOf, layoutOf, makeT } from "@/lib/i18n";
import { menuOf } from "@/lib/menu";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageLoading from "@/components/PageLoading";
import { Suspense } from "react";

const newsreader = Newsreader({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-newsreader", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-instrument", display: "swap" });
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-ar", display: "swap", preload: false });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["500", "600"], variable: "--font-naskh", display: "swap", preload: false });

export async function generateMetadata() {
  const data = await getCatalog();
  if (data.offline) return { title: "Opening soon" };
  const s = data.site;
  return {
    title: { default: s.seo?.title || s.name, template: `%s · ${s.name}` },
    description: s.seo?.description || s.tagline || undefined,
    openGraph: { title: s.seo?.title || s.name, description: s.seo?.description || s.tagline || undefined, images: s.seo?.image || s.hero?.image ? [s.seo?.image || s.hero?.image] : undefined },
    icons: s.logo ? { icon: s.logo } : undefined,
  };
}

export const viewport = { themeColor: "#faf9f5", viewportFit: "cover" };

export default async function RootLayout({ children }) {
  const data = await getCatalog();
  const fonts = `${newsreader.variable} ${instrument.variable} ${plexAr.variable} ${naskh.variable}`;

  if (data.offline) {
    const t = makeT("en");
    return (
      <html lang="en" className={fonts}>
        <body>
          <main className="center-page">
            <div className="wrap" style={{ display: "grid", gap: 14, justifyItems: "center" }}>
              <p className="eyebrow">{t("Opening soon")}</p>
              <h1 style={{ fontSize: "clamp(40px, 6vw, 72px)" }}>{t("Opening soon")}</h1>
              <p className="muted" style={{ maxWidth: 440 }}>{t("We're putting the finishing touches on our store.")}</p>
            </div>
          </main>
        </body>
      </html>
    );
  }

  const site = data.site;
  const lang = site.language || "en";
  return (
    <html lang={lang} dir={dirOf(lang)} className={fonts} data-theme={site.theme || "ivory"} data-motion={site.motion || "full"} data-layout={layoutOf(site)} style={{ "--accent": site.accent || "#D97757" }}>
      <body>
        <Providers site={site}>
          <Header menu={menuOf(data)} categories={data.categories} departments={data.departments || []} brands={data.brands || []} hasSale={data.home?.sale?.length > 0} />
          {children}
          <Suspense>
            <PageLoading label={makeT(lang)("Loading…")} />
          </Suspense>
          <Footer menu={menuOf(data)} categories={data.categories} brands={data.brands || []} />
        </Providers>
      </body>
    </html>
  );
}
