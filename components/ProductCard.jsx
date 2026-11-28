"use client";
// A product card: the photo lifts and slowly zooms on hover and crossfades
// to the second photo; color dots switch the photo; "Add to cart" slides up
// for single products (styles open their page to pick a size).
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useCart, useSite } from "./Providers";
import { Plus, Arrow } from "./Icons";

const BADGE_LABEL = { sale: "Sale", new: "New", lowStock: "Low stock", madeToOrder: "Made to order", soldOut: "Sold out" };

export function Price({ price, compareAt, from }) {
  const { t, fmt } = useSite();
  return (
    <span className="price-row">
      {from && <span className="muted" style={{ fontSize: 13 }}>{t("From")}</span>}
      <span className={`price ${compareAt ? "sale" : ""}`}>{fmt(price)}</span>
      {compareAt ? <span className="compare">{fmt(compareAt)}</span> : null}
    </span>
  );
}

export default function ProductCard({ card, index = 0 }) {
  const { t } = useSite();
  const { add } = useCart();
  const [swatch, setSwatch] = useState(null);
  const p = card.product;
  const image = swatch?.image || p.images[0];
  const alt = !swatch && p.images[1];
  const single = card.kind === "product" || card.variants.length === 1;
  const href = `/p/${(swatch && card.variants.find((v) => v.images[0] === swatch.image)?.id) || p.id}`;
  const badges = card.badges.filter((b) => b !== "lowStock" || single).slice(0, 2);
  const from = card.minPrice !== card.maxPrice;

  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="card-media">
        {image ? (
          <>
            <img src={image} alt={p.title} loading={index < 4 ? "eager" : "lazy"} />
            {alt && <img className="alt" src={alt} alt="" loading="lazy" />}
          </>
        ) : (
          <span className="card-placeholder">{p.title.slice(0, 1)}</span>
        )}
        {badges.length > 0 && (
          <div className="badges">
            {badges.map((b) => (
              <span key={b} className={`badge badge-${b}`}>
                {t(BADGE_LABEL[b])}
              </span>
            ))}
          </div>
        )}
        {card.inStock &&
          (single ? (
            <button type="button" className="card-quick" onClick={() => add(p)} aria-label={`${t("Add to cart")}: ${p.title}`}>
              <Plus width={16} height={16} /> {t("Add to cart")}
            </button>
          ) : (
            <Link href={href} className="card-quick" tabIndex={-1}>
              {t("Choose {0}", { 0: (p.style?.options || []).map((o) => o.name.toLowerCase()).join(" & ") })} <Arrow width={16} height={16} />
            </Link>
          ))}
      </div>
      <div className="card-body">
        {p.brand && <span className="card-brand">{p.brand}</span>}
        <h3 className="card-title" style={{ fontFamily: "var(--font-sans)", letterSpacing: 0 }}>
          <Link href={href}>{p.title}</Link>
        </h3>
        <Price price={single ? p.price : card.minPrice} compareAt={single ? p.compareAt : null} from={!single && from} />
        {card.swatches?.length > 1 && (
          <div className="swatches">
            {card.swatches.slice(0, 6).map((s) => (
              <button
                key={s.value}
                type="button"
                className="swatch"
                style={{ background: s.hex }}
                aria-label={s.value}
                aria-pressed={swatch?.value === s.value}
                onMouseEnter={() => s.image && setSwatch(s)}
                onFocus={() => s.image && setSwatch(s)}
                onClick={() => setSwatch(s)}
              />
            ))}
            {card.swatches.length > 6 && <span className="more-swatches">+{card.swatches.length - 6}</span>}
          </div>
        )}
      </div>
    </motion.article>
  );
}
