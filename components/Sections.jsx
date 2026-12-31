"use client";
// Homepage building blocks. Everything is visible as soon as the page
// arrives; the one animated moment is the hero, in plain CSS (hero-in /
// unveil in globals.css), so it never waits for scripts and never leaves a
// photo hidden.
import Link from "next/link";
import { useSite } from "./Providers";
import Row from "./Row";
import ProductCard, { Price } from "./ProductCard";
import { Arrow, ArrowUpRight } from "./Icons";
import { pic, SIZES } from "@/lib/img";

export const waLink = (n) => `https://wa.me/${String(n).replace(/\D/g, "")}`;

// The hero's words and buttons (all three looks share them).
export function HeroText({ light = false, cta }) {
  const { site, t } = useSite();
  const h = site.hero || {};
  const title = h.title || site.tagline || site.name;
  return (
    <div className="hero-text">
      {/* an English title in an Arabic store keeps its own direction */}
      <h1 dir={/[\u0590-\u08FF]/.test(title) ? "rtl" : "ltr"}>{title}</h1>
      {h.subtitle && <p className="hero-sub">{h.subtitle}</p>}
      <div className="hero-actions">
        <Link href={h.ctaLink || "/shop"} className={`btn ${light ? "btn-light" : "btn-primary"}`}>
          {h.ctaText || cta || t("Shop now")} <Arrow width={18} height={18} />
        </Link>
        {site.contact?.whatsapp && (
          <a href={waLink(site.contact.whatsapp)} target="_blank" rel="noreferrer" className={`btn ${light ? "btn-glass" : "btn-ghost"}`}>
            {t("Chat on WhatsApp")}
          </a>
        )}
      </div>
    </div>
  );
}

export function HeroPick({ main }) {
  if (!main) return null;
  return (
    <Link href={`/p/${main.id}`} className="hero-card">
      {main.images[0] && <img {...pic(main.images[0], SIZES.thumb)} alt="" />}
      <span>
        <strong style={{ display: "block", fontWeight: 600 }}>{main.title}</strong>
        <Price price={main.price} compareAt={main.compareAt} />
      </span>
      <ArrowUpRight width={18} height={18} />
    </Link>
  );
}

export function Hero({ main }) {
  const { site } = useSite();
  const image = site.hero?.image || main?.images?.[0];
  if (!image) {
    return (
      <section className="hero hero-plain">
        <div className="wrap">
          <HeroText />
        </div>
      </section>
    );
  }
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <HeroText />
        <div className="hero-visual unveil">
          <img {...pic(image, SIZES.half)} alt="" fetchPriority="high" />
          <HeroPick main={main} />
        </div>
      </div>
    </section>
  );
}

export function SectionHead({ title, href }) {
  const { t } = useSite();
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {href && (
        <Link href={href} className="link" style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          {t("View all")} <Arrow width={16} height={16} />
        </Link>
      )}
    </div>
  );
}

// A photo tile that opens a category (or the whole shop).
function Tile({ item: c, className = "" }) {
  const { t } = useSite();
  return (
    <Link href={c.href || `/categories/${c.id}`} className={`cat ${className}`} style={{ display: "block" }}>
      {c.image && <img {...pic(c.image, SIZES.card)} alt="" loading="lazy" />}
      <span className="cat-label">
        <span>
          <h3>{t(c.name)}</h3>
          <span style={{ fontSize: 13, opacity: 0.85 }}>{c.count === 1 ? t("1 product") : t("{0} products", { 0: c.count })}</span>
        </span>
        <span className="cat-arrow">
          <Arrow width={18} height={18} />
        </span>
      </span>
    </Link>
  );
}

// Rows are always full: 8 or 4 products (6 or 3 in the showroom, which has
// three columns). A short row is filled at normal size, never stretched:
// first with `more` products, then with `tiles` that open categories.
// "View all" has the rest.
export function ProductRow({ title, cards, href, rows = 1, more = [], tiles = [] }) {
  const { layout } = useSite();
  if (!cards.length) return null;
  const cols = layout === "furniture" ? 3 : 4;
  const have = new Set(cards.map((c) => c.key));
  const all = cards.length < cols ? [...cards, ...more.filter((c) => !have.has(c.key))].slice(0, cols) : cards;
  const show = all.length < cols ? all : all.slice(0, Math.min(rows, Math.floor(all.length / cols)) * cols);
  const fill = tiles.slice(0, Math.max(0, cols - show.length));
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <div className={`grid n${show.length + fill.length}`}>
          {show.map((c, i) => (
            <ProductCard key={c.key} card={c} index={i} />
          ))}
          {fill.map((c) => (
            <Tile key={c.id} item={c} className="fill" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Categories({ title, categories, href = "/categories" }) {
  if (categories.length < 2) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <Row className={`cats n${categories.length}`}>
          {categories.map((c) => (
            <Tile key={c.id} item={c} />
          ))}
        </Row>
      </div>
    </section>
  );
}

export function Story() {
  const { site } = useSite();
  const s = site.story || {};
  if (!s.title && !s.body) return null;
  return (
    <section className="section">
      <div className="wrap">
        <div className={`story ${s.image ? "" : "no-image"}`}>
          <div className="story-text">
            {s.title && <h2>{s.title}</h2>}
            {s.body && <p>{s.body}</p>}
          </div>
          {s.image && (
            <div className="story-img">
              <img {...pic(s.image, SIZES.half)} alt="" loading="lazy" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// "Shop by brand": each brand as a card with a photo of one of its products,
// its name large and how many items it has. Scrolls sideways on phones.
export function Brands({ title, brands, href = "/brands" }) {
  const { t } = useSite();
  if (brands.length < 2) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <Row className="brands">
          {brands.map((b, i) => (
            <Link key={b.name} href={`/brands/${encodeURIComponent(b.name)}`} className="brand-card">
                <span className="brand-photo">{b.image ? <img {...pic(b.image, SIZES.thumb)} alt="" loading="lazy" /> : <span>{b.name.slice(0, 1)}</span>}</span>
                <span className="brand-name">{b.name}</span>
                <span className="brand-count">{b.count === 1 ? t("1 product") : t("{0} products", { 0: b.count })}</span>
                <span className="brand-arrow">
                  <ArrowUpRight width={16} height={16} />
                </span>
              </Link>
          ))}
        </Row>
      </div>
    </section>
  );
}
