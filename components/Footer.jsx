"use client";
// Footer built from what the shop filled in (Settings -> Website): brand,
// pages, contact, and social links. Its layout follows how much there is -
// one centered column with only a few links, up to four columns with more.
import Link from "next/link";
import { useSite } from "./Providers";
import { LINK_ICONS, WhatsApp, Phone, Mail, Pin, Clock, File } from "./Icons";
import { pic, SIZES } from "@/lib/img";

const SOCIAL = new Set(["instagram", "facebook", "tiktok", "whatsapp"]);
const NAMES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", whatsapp: "WhatsApp", phone: "Phone", email: "Email", map: "Map", website: "Website" };

function hrefOf(l) {
  if (l.type === "email" && !/^mailto:/i.test(l.url)) return `mailto:${l.url}`;
  if (l.type === "phone" && !/^tel:/i.test(l.url)) return `tel:${l.url}`;
  return l.url;
}

export default function Footer({ categories = [], departments = [], brands = [] }) {
  const { site, t } = useSite();
  const c = site.contact || {};
  const links = site.links || [];
  const socials = links.filter((l) => SOCIAL.has(l.type));
  const others = links.filter((l) => !SOCIAL.has(l.type));
  const pages = site.pages.filter((p) => p.showInFooter);
  const contactRows = [
    c.phone && { href: `tel:${c.phone}`, label: c.phone, icon: Phone, ltr: true },
    c.whatsapp && { href: `https://wa.me/${c.whatsapp.replace(/\D/g, "")}`, label: c.whatsapp, icon: WhatsApp, ltr: true, external: true },
    c.email && { href: `mailto:${c.email}`, label: c.email, icon: Mail, ltr: true },
    c.address && { label: c.address, icon: Pin },
    c.hours && { label: c.hours, icon: Clock },
  ].filter(Boolean);

  const columns = [];
  const depts = departments.length > 1 ? departments.slice(0, 4).map((d) => ({ href: `/shop?department=${encodeURIComponent(d.name)}`, label: d.name })) : [];
  const shop = [{ href: "/shop", label: t("All products") }, ...depts, ...categories.slice(0, Math.max(2, 5 - depts.length)).map((x) => ({ href: `/categories/${x.id}`, label: x.name }))];
  if (categories.length > 1) shop.push({ href: "/categories", label: t("All categories") });
  if (brands.length > 1) shop.push({ href: "/brands", label: t("All brands") });
  if (categories.length || depts.length) columns.push({ title: t("Shop"), items: shop });
  if (pages.length || others.length) columns.push({ title: t("Pages"), items: [...pages.map((p) => ({ href: `/pages/${p.slug}`, label: p.title, icon: File })), ...others.map((l) => ({ href: hrefOf(l), label: l.label || t(NAMES[l.type] || "Website"), external: true, icon: LINK_ICONS[l.type] || LINK_ICONS.website }))] });
  if (contactRows.length) columns.push({ title: t("Contact"), items: contactRows });
  const cols = Math.min(4, 1 + columns.length);
  const wa = c.whatsapp?.replace(/\D/g, "");

  return (
    <>
      <footer className="footer">
        <div className="wrap">
          <div className={`footer-grid cols-${cols}`}>
            <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
              <Link href="/" className="footer-brand">
                {site.logo && <img {...pic(site.logo, SIZES.thumb)} alt="" className="footer-logo" />}
                <span>{site.name}</span>
              </Link>
              {site.tagline && <p style={{ margin: 0, maxWidth: 360 }}>{site.tagline}</p>}
              {socials.length > 0 && (
                <div className="socials">
                  {socials.map((l, i) => {
                    const Icon = LINK_ICONS[l.type];
                    return (
                      <a key={i} className="social" href={hrefOf(l)} target="_blank" rel="noreferrer" aria-label={l.label || NAMES[l.type]}>
                        <Icon />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
            {columns.map((col) => (
              <div key={col.title}>
                <h4>{col.title}</h4>
                <div className="footer-list">
                  {col.items.map((it, i) =>
                    it.href ? (
                      it.external || /^(mailto|tel|https?):/i.test(it.href) ? (
                        <a key={i} href={it.href} target={it.external ? "_blank" : undefined} rel="noreferrer" className="link footer-item" style={{ justifySelf: cols === 1 ? "center" : "start" }}>
                          {it.icon && <it.icon />}
                          {it.ltr ? <bdi dir="ltr">{it.label}</bdi> : it.label}
                        </a>
                      ) : (
                        <Link key={i} href={it.href} className="link footer-item" style={{ justifySelf: cols === 1 ? "center" : "start" }}>
                          {it.icon && <it.icon />}
                          {it.label}
                        </Link>
                      )
                    ) : (
                      <span key={i} className="footer-item" style={{ justifySelf: cols === 1 ? "center" : "start" }}>
                        {it.icon && <it.icon />}
                        {it.label}
                      </span>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <span>{t("Powered by Invento")}</span>
          </div>
        </div>
      </footer>
      {wa && (
        <a className="wa-float" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label={t("Chat on WhatsApp")}>
          <WhatsApp />
        </a>
      )}
    </>
  );
}
