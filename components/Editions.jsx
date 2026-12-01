"use client";
// Layouts that suit the kind of business (Settings -> Website -> Layout).
//
// Showroom (furniture): a full-screen hero whose photo slowly settles in
// (Ken Burns) and grows as you scroll away; categories become "rooms",
// large photos that unveil from the bottom and drift inside their frame.
//
// Lookbook (clothing): an editorial collage of photos moving at different
// speeds, and an asymmetric category grid.
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import useCalm from "@/lib/useCalm";
import { useSite } from "./Providers";
import { Price } from "./ProductCard";
import { Hero, Reveal, SectionHead, Words } from "./Sections";
import { Arrow, ArrowUpRight } from "./Icons";
import { pic, SIZES } from "@/lib/img";

const ease = [0.22, 1, 0.36, 1];
const fade = (d) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } });
const wa = (n) => `https://wa.me/${String(n).replace(/\D/g, "")}`;

// ---------------------------------------------------------------- showroom

export function HeroShowroom({ main }) {
  const { site, t } = useSite();
  const calm = useCalm();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const grow = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "45%"]);
  const textFade = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const veil = useTransform(scrollYProgress, [0, 1], [0.32, 0.7]);
  const h = site.hero || {};
  const image = h.image || main?.images?.[0];
  if (!image) return <Hero main={main} />;
  const title = h.title || site.tagline || site.name;

  return (
    <section className="sr-hero" ref={ref}>
      <motion.div className="sr-frame" initial={calm ? false : { clipPath: "inset(7% 5% 7% 5% round 36px)" }} animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }} transition={{ duration: 1.7, ease }}>
        <motion.div className="sr-media" style={calm ? undefined : { scale: grow }}>
          <motion.img {...pic(image, SIZES.full)} alt="" initial={calm ? false : { scale: 1.22 }} animate={{ scale: 1 }} transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }} />
        </motion.div>
        <motion.div className="sr-veil" style={{ opacity: calm ? 0.45 : veil }} />
      </motion.div>
      <motion.div className="wrap sr-content" style={calm ? undefined : { y: textY, opacity: textFade }}>
        <motion.p className="eyebrow sr-eyebrow" {...fade(0.7)}>{site.name}</motion.p>
        <h1>
          <Words text={title} delay={0.85} />
        </h1>
        {h.subtitle && <motion.p className="sr-sub" {...fade(1.3)}>{h.subtitle}</motion.p>}
        <motion.div className="hero-actions" {...fade(1.45)}>
          <Link href={h.ctaLink || "/shop"} className="btn btn-light">
            {h.ctaText || t("Shop now")} <Arrow width={18} height={18} />
          </Link>
          {site.contact?.whatsapp && (
            <a href={wa(site.contact.whatsapp)} target="_blank" rel="noreferrer" className="btn btn-glass">
              {t("Chat on WhatsApp")}
            </a>
          )}
        </motion.div>
      </motion.div>
      {main && (
        <motion.div className="sr-pick" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8, duration: 0.9, ease }}>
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
      <motion.div className="sr-cue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }} aria-hidden="true">
        <span>{t("Scroll")}</span>
        <i />
      </motion.div>
    </section>
  );
}

function Room({ c, i }) {
  const { t } = useSite();
  const calm = useCalm();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);
  const href = c.href || `/categories/${c.id}`;
  return (
    <article className={`room ${i % 2 ? "flip" : ""}`} ref={ref}>
      <Link href={href} className="room-media" aria-label={c.name}>
        <motion.div
          className="room-reveal"
          initial={calm ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
          whileInView={calm ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={{ once: true, margin: "0px 0px -18% 0px" }}
          transition={{ duration: 1.4, ease }}
        >
          {c.image ? <motion.img {...pic(c.image, "(max-width: 860px) 100vw, 60vw")} alt="" loading="lazy" style={calm ? undefined : { y: drift }} /> : <span className="card-placeholder">{c.name.slice(0, 1)}</span>}
        </motion.div>
      </Link>
      <div className="room-text">
        <Reveal delay={0.15}>
          <span className="room-index">{String(i + 1).padStart(2, "0")}</span>
        </Reveal>
        <Reveal delay={0.25}>
          <h3>{c.name}</h3>
        </Reveal>
        <Reveal delay={0.35}>
          <p className="muted" style={{ margin: 0 }}>{c.count === 1 ? t("1 product") : t("{0} products", { 0: c.count })}</p>
        </Reveal>
        <Reveal delay={0.45}>
          <Link href={href} className="room-link">
            {t("Explore")} <Arrow width={18} height={18} />
          </Link>
        </Reveal>
      </div>
    </article>
  );
}

export function Rooms({ title, categories, href = "/categories" }) {
  if (!categories.length) return null;
  return (
    <section className="section rooms">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <div className="room-list">
          {categories.slice(0, 6).map((c, i) => (
            <Room key={c.id} c={c} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- lookbook

export function HeroLookbook({ main, images }) {
  const { site, t } = useSite();
  const calm = useCalm();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y0 = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const y1 = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["0%", "-36%"]);
  const ys = [y0, y1, y2];
  const h = site.hero || {};
  if (!images.length) return <Hero main={main} />;
  const title = h.title || site.tagline || site.name;

  return (
    <section className="lb-hero" ref={ref}>
      <div className="wrap lb-grid">
        <div className="lb-text">
          <motion.p className="eyebrow" {...fade(0)}>{site.name}</motion.p>
          <h1 style={{ marginTop: 14 }}>
            <Words text={title} />
          </h1>
          {h.subtitle && <motion.p className="hero-sub" {...fade(0.5)}>{h.subtitle}</motion.p>}
          <motion.div className="hero-actions" {...fade(0.65)}>
            <Link href={h.ctaLink || "/shop"} className="btn btn-primary">
              {h.ctaText || t("Shop the look")} <Arrow width={18} height={18} />
            </Link>
          </motion.div>
        </div>
        <div className={`lb-collage n${Math.min(3, images.length)}`}>
          {images.slice(0, 3).map((src, i) => (
            <motion.div key={src} className={`lb-tile lb-${i}`} style={calm ? undefined : { y: ys[i] }}>
              <motion.div
                className="lb-inner"
                initial={calm ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0% round 22px)" }}
                animate={calm ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0% round 22px)" }}
                transition={{ duration: 1.3, delay: 0.2 + i * 0.18, ease }}
              >
                <motion.img {...pic(src, SIZES.half)} alt="" initial={calm ? false : { scale: 1.3 }} animate={{ scale: 1 }} transition={{ duration: 1.8, delay: 0.2 + i * 0.18, ease }} />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LookbookCategories({ title, categories, href = "/categories" }) {
  const { t } = useSite();
  if (categories.length < 2) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <div className={`lb-cats n${Math.min(categories.length, 5)}`}>
          {categories.slice(0, 5).map((c, i) => (
            <Reveal key={c.id} delay={i * 0.08} className="lb-cat-cell">
              <Link href={c.href || `/categories/${c.id}`} className="cat lb-cat">
                {c.image && <img {...pic(c.image, SIZES.half)} alt="" loading="lazy" />}
                <span className="cat-label">
                  <span>
                    <h3>{c.name}</h3>
                    <span className="lb-cat-line" />
                  </span>
                  <span className="cat-arrow">
                    <Arrow width={18} height={18} />
                  </span>
                </span>
                <span className="sr-only">{t("{0} products", { 0: c.count })}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
