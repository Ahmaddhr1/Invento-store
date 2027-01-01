"use client";
import { useSite } from "@/components/Providers";

// Invento couldn't be reached while making this page.
export default function ErrorPage({ reset }) {
  const { t } = useSite();
  return (
    <section className="center-page">
      <div className="wrap" style={{ display: "grid", gap: 18, justifyItems: "center" }}>
        <p className="muted">{t("Something went wrong. Please try again.")}</p>
        <button type="button" className="btn btn-primary" onClick={() => (reset(), window.location.reload())}>{t("Try again")}</button>
      </div>
    </section>
  );
}
