import Link from "@/components/Link";
import { getCatalog } from "@/lib/api";
import { makeT } from "@/lib/i18n";

export default async function NotFound() {
  const data = await getCatalog();
  const t = makeT(data.offline ? "en" : data.site.language);
  return (
    <section className="center-page">
      <div className="wrap" style={{ display: "grid", gap: 18, justifyItems: "center" }}>
        <div>
          <p className="eyebrow">404</p>
        </div>
        <div>
          <h1>{t("This page doesn't exist")}</h1>
        </div>
        <div>
          <p className="muted" style={{ margin: 0, maxWidth: 460 }}>{t("The link may be mistyped, or the product is no longer available.")}</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/shop" className="btn btn-primary">{t("Continue shopping")}</Link>
          <Link href="/" className="btn btn-ghost">{t("Back to home")}</Link>
        </div>
      </div>
    </section>
  );
}
