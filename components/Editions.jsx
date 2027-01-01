"use client";
// Looks that suit the kind of business (Settings -> Website -> Layout).
//
// Showroom (furniture): a full-screen photo that slowly settles in.
// Lookbook (clothing): a collage of three photos that unveil one after another.
// Both use a mosaic of large tiles for their rooms / departments. All motion
// is CSS and plays once (see globals.css).
import Link from "@/components/Link";
import { useSite } from "./Providers";
import { Hero, HeroPick, HeroText, SectionHead } from "./Sections";
import { Arrow } from "./Icons";
import { pic, SIZES } from "@/lib/img";

export function HeroShowroom({ main }) {
  const { site } = useSite();
  const image = site.hero?.image || main?.images?.[0];
  if (!image) return <Hero main={main} />;
  return (
    <section className="sr-hero">
      <div className="sr-frame">
        <img {...pic(image, SIZES.full)} alt="" fetchPriority="high" />
      </div>
      <div className="wrap sr-content">
        <HeroText light />
        <div className="sr-pick">
          <HeroPick main={main} />
        </div>
      </div>
    </section>
  );
}

export function HeroLookbook({ main, images }) {
  const { t } = useSite();
  if (!images.length) return <Hero main={main} />;
  return (
    <section className="lb-hero">
      <div className="wrap lb-grid">
        <HeroText cta={t("Shop the look")} />
        <div className={`lb-collage n${Math.min(3, images.length)}`}>
          {images.slice(0, 3).map((src, i) => (
            <div key={src} className={`lb-tile unveil lb-${i}`} style={{ "--i": i }}>
              <img {...pic(src, SIZES.half)} alt="" fetchPriority={i ? undefined : "high"} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Two to five tiles that always fill their block: the first one large.
export function Mosaic({ title, items, href = "/categories" }) {
  const { t } = useSite();
  if (items.length < 2) return null;
  const show = items.slice(0, 5);
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} href={href} />
        <div className={`lb-cats n${show.length}`}>
          {show.map((c) => (
            <Link key={c.id} href={c.href || `/categories/${c.id}`} className="cat lb-cat">
              {c.image && <img {...pic(c.image, SIZES.half)} alt="" loading="lazy" />}
              <span className="cat-label">
                <span>
                  <h3>{t(c.name)}</h3>
                  <span className="cat-count">{c.count === 1 ? t("1 product") : t("{0} products", { 0: c.count })}</span>
                </span>
                <span className="cat-arrow">
                  <Arrow width={18} height={18} />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
