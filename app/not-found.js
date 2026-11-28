import Link from "next/link";
import { getCatalog } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { Reveal } from "@/components/Sections";

export default async function NotFound() {
  const data = await getCatalog();
  const t = makeT(data.offline ? "en" : data.site.language);
  return (
    <section className="center-page">
      <div className="wrap" style={{ display: "grid", gap: 18, justifyItems: "center" }}>
        <Reveal>
          <p className="eyebrow">404</p>
        </Reveal>
        <Reveal delay={0.06}>
          <h1>{t("This page doesn't exist")}</h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="muted" style={{ margin: 0, maxWidth: 460 }}>{t("The link may be mistyped, or the product is no longer available.")}</p>
        </Reveal>
        <Reveal delay={0.18} style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/shop" className="btn btn-primary">{t("Continue shopping")}</Link>
          <Link href="/" className="btn btn-ghost">{t("Back to home")}</Link>
        </Reveal>
      </div>
    </section>
  );
}
