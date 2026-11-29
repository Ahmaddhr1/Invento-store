"use client";
// Product page. Gallery: photos crossfade, swipe on phones, zoom follows the
// mouse on computers. Picking a size/color switches the variant in place
// (the address follows). The add button turns into a check when added.
import { useMemo, useState } from "react";
import Link from "next/link";
import { sortSizes } from "@/lib/sizes";
import { AnimatePresence, motion } from "motion/react";
import { useCart, useSite } from "./Providers";
import ProductCard, { Price } from "./ProductCard";

// Above-the-fold details animate in on load (not on scroll).
function Reveal({ children, delay = 0, y = 16, style }) {
  return (
    <motion.div style={style} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1 + delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
import { Check, ChevronLeft, ChevronRight, Clock, File, Minus, Plus, Shield, Truck } from "./Icons";
import { pic, SIZES } from "@/lib/img";

const valuesOf = (p) => (p.style?.options || []).map((o) => o.value);

function Gallery({ images, title }) {
  const { t, layout } = useSite();
  const grand = layout === "furniture";
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(null);
  // A new color/fabric brings its own photos: start again from the first
  // (the change itself animates - a slow wipe in the showroom layout).
  const sig = images.join("|");
  const [seen, setSeen] = useState(sig);
  if (seen !== sig) {
    setSeen(sig);
    setI(0);
  }
  const list = images.length ? images : [null];
  const go = (d) => setI((x) => (x + d + list.length) % list.length);
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  return (
    <div className="gallery">
      <div className="thumbs">
        {list.length > 1 &&
          list.map((src, j) => (
            <button key={src || j} type="button" className="thumb" aria-current={i === j} onClick={() => setI(j)} aria-label={`${title} ${j + 1}`}>
              {src && <img {...pic(src, SIZES.thumb)} alt="" />}
            </button>
          ))}
      </div>
      <div
        className="stage"
        onMouseMove={(e) => {
          if (window.matchMedia("(hover: none)").matches) return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {list[i] ? (
            <motion.img
              key={list[i]}
              {...pic(list[i], SIZES.half)}
              alt={title}
              initial={grand ? { clipPath: rtl ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)", scale: 1.08 } : { opacity: 0, scale: 1.04 }}
              animate={grand ? { clipPath: "inset(0% 0% 0% 0%)", scale: zoom ? 1.7 : 1 } : { opacity: 1, scale: zoom ? 1.7 : 1 }}
              exit={grand ? { opacity: 1, transition: { duration: 1.1 } } : { opacity: 0 }}
              transition={
                grand
                  ? { clipPath: { duration: 1.1, ease: [0.65, 0, 0.35, 1] }, scale: { duration: zoom ? 0.35 : 1.4, ease: [0.22, 1, 0.36, 1] } }
                  : { opacity: { duration: 0.5 }, scale: { duration: zoom ? 0.35 : 0.6, ease: [0.22, 1, 0.36, 1] } }
              }
              style={{ transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 50%" }}
              drag={list.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 60) go((info.offset.x < 0 ? 1 : -1) * (rtl ? -1 : 1));
              }}
            />
          ) : (
            <span className="card-placeholder" style={{ fontSize: 120 }}>{title.slice(0, 1)}</span>
          )}
        </AnimatePresence>
        {list.length > 1 && (
          <>
            <button type="button" className="stage-nav prev" onClick={() => go(-1)} aria-label={t("Previous photo")}>
              <ChevronLeft width={20} height={20} style={{ transform: rtl ? "scaleX(-1)" : undefined }} />
            </button>
            <button type="button" className="stage-nav next" onClick={() => go(1)} aria-label={t("Next photo")}>
              <ChevronRight width={20} height={20} style={{ transform: rtl ? "scaleX(-1)" : undefined }} />
            </button>
            <div className="dots">
              {list.map((_, j) => (
                <span key={j} aria-current={i === j} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Accordion({ title, children, open: startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="tabs">
      <button type="button" className="tab-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}
        <Plus />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="tab-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <div className="tab-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductView({ product: initial, siblings, related, relatedLabel }) {
  const { site, t, fmt, lang, layout } = useSite();
  const fee = Number(site.checkout?.deliveryFee || 0);
  const { add } = useCart();
  const [current, setCurrent] = useState(initial);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const p = current;
  const options = p.style?.options || [];

  // values per option, in first-seen order, with their swatch color
  const optionValues = useMemo(
    () =>
      options.map((o, i) => {
        const seen = new Map();
        for (const v of siblings) {
          const opt = v.style.options[i];
          if (opt && !seen.has(opt.value)) seen.set(opt.value, opt.hex);
        }
        return { name: o.name, values: sortSizes([...seen.entries()].map(([value, hex]) => ({ value, hex })), (v) => v.value) };
      }),
    [options, siblings]
  );
  const find = (vals) => siblings.find((v) => valuesOf(v).every((x, j) => x === vals[j]));
  const pick = (i, value) => {
    const want = valuesOf(p).map((x, j) => (j === i ? value : x));
    const next = find(want) || siblings.find((v) => valuesOf(v)[i] === value && v.inStock) || siblings.find((v) => valuesOf(v)[i] === value);
    if (next && next.id !== p.id) {
      setCurrent(next);
      setQty(1);
      window.history.replaceState(null, "", `/p/${next.id}`);
    }
  };
  const max = p.madeToOrder ? 99 : p.stockLeft ?? 99;
  const onAdd = () => {
    add(p, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };
  const hasDetails = p.rows?.length > 0;
  const dims = p.rows?.find((r) => r.key === "furniture.dimensions");

  return (
    <>
      <div className="wrap pdp">
        <Gallery images={p.images} title={p.title} />
        <div className="info">
          <Reveal y={16}>
            <div style={{ display: "grid", gap: 10 }}>
              {(p.brand || p.category || p.department) && (
                <p className="eyebrow crumbs">
                  {[
                    p.brand && <Link key="b" href={`/shop?brand=${encodeURIComponent(p.brand)}`} className="link">{p.brand}</Link>,
                    p.department && <Link key="d" href={`/shop?department=${encodeURIComponent(p.department)}`} className="link">{p.department}</Link>,
                    p.category && <Link key="c" href={`/shop?category=${p.category.id}`} className="link">{p.category.name}</Link>,
                  ]
                    .filter(Boolean)
                    .flatMap((el, i) => (i ? [<span key={`s${i}`}> · </span>, el] : [el]))}
                </p>
              )}
              <h1>{p.title}</h1>
              <AnimatePresence mode="wait">
                <motion.div key={p.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
                  <Price price={p.price} compareAt={p.compareAt} />
                </motion.div>
              </AnimatePresence>
              {p.summary && <p className="muted" style={{ margin: 0, fontSize: 17 }}>{p.summary}</p>}
              {layout === "furniture" && dims && (
                <div className="dims">
                  <span>{t("Dimensions")}</span>
                  <strong>{dims.value}</strong>
                </div>
              )}
            </div>
          </Reveal>

          {optionValues.map((o, i) => (
            <Reveal key={o.name} y={12} delay={0.05 * (i + 1)}>
              <div className="opt-label">
                <span>{o.name}</span>
                <span className="muted">{valuesOf(p)[i]}</span>
              </div>
              <div className="opt-values">
                {o.values.map((v) => {
                  const want = valuesOf(p).map((x, j) => (j === i ? v.value : x));
                  const target = find(want);
                  const off = !target || !target.inStock;
                  return (
                    <motion.button
                      key={v.value}
                      type="button"
                      className={`opt ${off ? "off" : ""}`}
                      aria-pressed={valuesOf(p)[i] === v.value}
                      title={!target ? t("Not available in this combination") : !target.inStock ? t("Sold out") : undefined}
                      onClick={() => pick(i, v.value)}
                      whileTap={{ scale: 0.95 }}
                    >
                      {v.hex && <span className="dot" style={{ background: v.hex }} />}
                      {v.value}
                    </motion.button>
                  );
                })}
              </div>
            </Reveal>
          ))}

          <Reveal y={12} delay={0.15}>
            <div className="buy-row">
              <div className="qty">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={t("Decrease")}>
                  <Minus width={16} height={16} />
                </button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label={t("Increase")}>
                  <Plus width={16} height={16} />
                </button>
              </div>
              <button type="button" className={`btn ${added ? "btn-accent" : "btn-primary"}`} disabled={!p.inStock} onClick={onAdd}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={added ? "ok" : !p.inStock ? "out" : "add"} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.25 }} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    {added ? (
                      <>
                        <Check width={18} height={18} /> {t("Added")}
                      </>
                    ) : !p.inStock ? (
                      t("Sold out")
                    ) : (
                      <>
                        {t("Add to cart")} · {fmt(p.price * qty)}
                      </>
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </Reveal>

          <Reveal y={10} delay={0.2}>
            <div style={{ display: "grid", gap: 10 }}>
              {p.stockLeft != null && p.inStock && (
                <p className="note" style={{ margin: 0, color: "var(--sale)" }}>
                  <Clock style={{ color: "var(--sale)" }} /> {t("Only {0} left", { 0: p.stockLeft })}
                </p>
              )}
              {p.madeToOrder && p.leadTimeDays && (
                <p className="note" style={{ margin: 0 }}>
                  <Clock /> {t("Ready in about {0} days", { 0: p.leadTimeDays })}
                </p>
              )}
              {p.onSale && p.saleEnds && (
                <p className="note" style={{ margin: 0 }}>
                  <Clock /> {t("Sale ends {0}", { 0: new Date(p.saleEnds).toLocaleDateString(lang === "ar" ? "ar-LB-u-nu-latn" : "en-US", { day: "numeric", month: "long" }) })}
                </p>
              )}
              <p className="note" style={{ margin: 0 }}>
                <Truck /> {t("Delivery")}: {fee ? fmt(fee) : t("Free")}
              </p>
              {p.rows?.some((r) => /warranty/i.test(r.key)) && (
                <p className="note" style={{ margin: 0 }}>
                  <Shield /> {t("Warranty")}: {t("{0} months", { 0: p.rows.find((r) => /warranty/i.test(r.key)).value })}
                </p>
              )}
            </div>
          </Reveal>

          <div>
            {p.description && (
              <Accordion title={t("Description")} open>
                {p.description}
              </Accordion>
            )}
            {hasDetails && (
              <Accordion title={t("Details")} open={!p.description}>
                <table className="spec">
                  <tbody>
                    {p.rows.map((r) => (
                      <tr key={r.key}>
                        <td>{r.label}</td>
                        <td>{r.value === "Yes" ? t("Yes") : r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Accordion>
            )}
            {p.specs?.length > 0 && (
              <Accordion title={t("Specifications")}>
                <table className="spec">
                  <tbody>
                    {p.specs.map((r, i) => (
                      <tr key={i}>
                        <td>{r.label}</td>
                        <td>{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Accordion>
            )}
            {p.tables?.map((tb, k) => (
              <Accordion key={k} title={tb.label === "Size guide" ? t("Size guide") : tb.label}>
                <div style={{ overflowX: "auto" }}>
                  <table className="spec">
                    <thead>
                      <tr>{tb.columns.map((c, i) => <td key={i} style={{ fontWeight: 600, color: "var(--ink)" }}>{c}</td>)}</tr>
                    </thead>
                    <tbody>
                      {tb.rows.map((r, i) => (
                        <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Accordion>
            ))}
            {p.files?.length > 0 && (
              <Accordion title={t("Documents")}>
                {p.files.map((f) => (
                  <a key={f.url} href={f.url} target="_blank" rel="noreferrer" className="chip doc">
                    <File width={16} height={16} /> {f.name}
                  </a>
                ))}
              </Accordion>
            )}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2>{t(layout === "furniture" && relatedLabel === "Complete the look" ? "Complete the room" : relatedLabel)}</h2>
            </div>
            <div className="grid">
              {related.map((c, i) => (
                <ProductCard key={c.key} card={c} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
