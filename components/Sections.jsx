"use client";
// Homepage building blocks: hero (headline words rise in, photo drifts with
// the scroll), category tiles, product rows, and the story block.
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import useCalm from "@/lib/useCalm";
import { useSite } from "./Providers";
import ProductCard, { Price } from "./ProductCard";
import { Arrow, ArrowUpRight } from "./Icons";
import { pic, SIZES } from "@/lib/img";

const rise = { hidden: { y: "105%" }, show: { y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } };

export function Reveal({ children, delay = 0, y = 24, className, style }) {
  return (
    <motion.div className={className} style={style} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function Words({ text, delay = 0.1 }) {
  return (
    // Each word is its own little box, so tell the browser the headline's own
    // direction - otherwise an English title in an Arabic store reads backwards.
    <motion.span dir={/[\u0590-\u08FF]/.test(text) ? "rtl" : "ltr"} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="word" aria-hidden="true">
          <motion.span style={{ display: "inline-block" }} variants={rise}>
            {w}
            {" "}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

export function Hero({ main }) {
  const { site, t } = useSite();
  const calm = useCalm();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const h = site.hero || {};
  const title = h.title || site.tagline || site.name;
  const image = h.image || main?.images?.[0];
  const cta = h.ctaText || t("Shop now");
  const link = h.ctaLink || "/shop";
  const fade = (d) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: d, ease: [0.22, 1, 0.36, 1] } });

  if (!image) {
    return (
      <section className="hero hero-plain" ref={ref}>
        <div className="wrap">
          <motion.p className="eyebrow" {...fade(0)}>{site.name}</motion.p>
          <h1 style={{ marginTop: 14 }}><Words text={title} /></h1>
          {h.subtitle && <motion.p className="hero-sub" {...fade(0.45)}>{h.subtitle}</motion.p>}
          <motion.div className="hero-actions" {...fade(0.6)}>
            <Link href={link} className="btn btn-primary">{cta} <Arrow width={18} height={18} /></Link>
          </motion.div>
        </div>
      </section>
    );
  }
  return (
    <section className="hero" ref={ref}>
      <div className="wrap hero-grid">
        <div>
          <motion.p className="eyebrow" {...fade(0)}>{site.name}</motion.p>
          <h1 style={{ marginTop: 14 }}><Words text={title} /></h1>
          {h.subtitle && <motion.p className="hero-sub" {...fade(0.45)}>{h.subtitle}</motion.p>}
          <motion.div className="hero-actions" {...fade(0.6)}>
            <Link href={link} className="btn btn-primary">{cta} <Arrow width={18} height={18} /></Link>
            {site.contact?.whatsapp && (
              <a href={`https://wa.me/${site.contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="btn btn-ghost">
                {t("Chat on WhatsApp")}
              </a>
            )}
          </motion.div>
        </div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.96, borderRadius: 48 }} animate={{ opacity: 1, scale: 1, borderRadius: 28 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
          <motion.img {...pic(image, SIZES.half)} alt="" style={calm ? undefined : { y, scale }} />
          {main && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }}>
              <Link href={`/p/${main.id}`} className="hero-card">
                {main.images[0] && <img {...pic(main.images[0], SIZES.thumb)} alt="" />}
                <span>
                  <strong style={{ display: "block", fontWeight: 600 }}>{main.title}</strong>
                  <Price price={main.price} compareAt={main.compareAt} />
                </span>
                <ArrowUpRight width={18} height={18} />
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export function SectionHead({ title, href }) {
  const { t } = useSite();
  return (
    <Reveal className="section-head">
      <h2>{title}</h2>
      {href && (
        <Link href={href} className="link" style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          {t("View all")} <Arrow width={16} height={16} />
        </Link>
      )}
    </Reveal>
  );
}

export function ProductRow({ title, cards, href }) {
  if (!cards.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <div className="grid">
          {cards.map((c, i) => (
            <ProductCard key={c.key} card={c} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Categories({ title, categories, href = "/categories" }) {
  const { t } = useSite();
  if (categories.length < 2) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <div className="cats">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.06}>
              <Link href={c.href || `/categories/${c.id}`} className="cat" style={{ display: "block" }}>
                {c.image && <img {...pic(c.image, SIZES.card)} alt="" loading="lazy" />}
                <span className="cat-label">
                  <span>
                    <h3>{c.name}</h3>
                    <span style={{ fontSize: 13, opacity: 0.85 }}>{t("{0} products", { 0: c.count })}</span>
                  </span>
                  <span className="cat-arrow">
                    <Arrow width={18} height={18} />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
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
        <Reveal className="story">
          <div>
            <p className="eyebrow">{site.name}</p>
            <h2 style={{ margin: "12px 0 16px" }}>{s.title}</h2>
            <p style={{ margin: 0 }}>{s.body}</p>
          </div>
          {s.image && (
            <div className="story-img">
              <img {...pic(s.image, SIZES.half)} alt="" loading="lazy" />
            </div>
          )}
        </Reveal>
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
        <div className="brands">
          {brands.map((b, i) => (
            <Reveal key={b.name} delay={Math.min(i, 6) * 0.05}>
              <Link href={`/brands/${encodeURIComponent(b.name)}`} className="brand-card">
                <span className="brand-photo">{b.image ? <img {...pic(b.image, SIZES.thumb)} alt="" loading="lazy" /> : <span>{b.name.slice(0, 1)}</span>}</span>
                <span className="brand-name">{b.name}</span>
                <span className="brand-count">{b.count === 1 ? t("1 product") : t("{0} products", { 0: b.count })}</span>
                <span className="brand-arrow">
                  <ArrowUpRight width={16} height={16} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
