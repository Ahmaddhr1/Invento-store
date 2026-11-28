"use client";
// Shop: search, category chips, sort and "in stock only". Filtering is
// instant, and cards glide to their new places instead of jumping.
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useSite } from "./Providers";
import ProductCard from "./ProductCard";
import { Search } from "./Icons";

export default function ShopView({ cards, categories, initial }) {
  const { t } = useSite();
  const [q, setQ] = useState(initial.q);
  const [cat, setCat] = useState(initial.category);
  const [sale, setSale] = useState(initial.sale);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState("new");
  const searchRef = useRef(null);
  useEffect(() => {
    if (initial.focus) searchRef.current?.focus();
  }, [initial.focus]);
  // keep the address shareable
  useEffect(() => {
    const sp = new URLSearchParams();
    if (cat) sp.set("category", cat);
    if (q) sp.set("q", q);
    if (sale) sp.set("sale", "1");
    const url = `/shop${sp.toString() ? `?${sp}` : ""}`;
    window.history.replaceState(null, "", url);
  }, [cat, q, sale]);

  const list = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let out = cards.filter((c) => {
      if (cat && !c.variants.some((v) => v.category?.id === cat)) return false;
      if (sale && !c.onSale) return false;
      if (inStock && !c.inStock) return false;
      if (!words.length) return true;
      const hay = [c.product.title, c.product.brand, c.product.category?.name, ...c.variants.flatMap((v) => [v.name, ...(v.tags || [])])].join(" ").toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    out = [...out];
    if (sort === "asc") out.sort((a, b) => a.minPrice - b.minPrice);
    else if (sort === "desc") out.sort((a, b) => b.maxPrice - a.maxPrice);
    else out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return out;
  }, [cards, q, cat, sale, inStock, sort]);

  const current = categories.find((c) => c.id === cat);
  const reset = () => {
    setQ("");
    setCat("");
    setSale(false);
    setInStock(false);
  };

  return (
    <>
      <section className="shop-head">
        <div className="wrap">
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {list.length === 1 ? t("1 product") : t("{0} products", { 0: list.length })}
          </motion.p>
          <AnimatePresence mode="wait">
            <motion.h1 key={current?.id || (sale ? "sale" : "all")} style={{ marginTop: 10 }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }}>
              {current?.name || (sale ? t("On sale") : t("All products"))}
            </motion.h1>
          </AnimatePresence>
        </div>
      </section>
      <div className="toolbar">
        <div className="wrap toolbar-row">
          <div className="chips" role="toolbar">
            <button type="button" className="chip" aria-pressed={!cat && !sale} onClick={() => { setCat(""); setSale(false); }}>
              {t("All")}
            </button>
            {categories.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? "" : c.id)}>
                {c.name}
              </button>
            ))}
            {cards.some((c) => c.onSale) && (
              <button type="button" className="chip" aria-pressed={sale} onClick={() => setSale(!sale)}>
                {t("On sale")}
              </button>
            )}
          </div>
          <label className="field-search">
            <Search />
            <input ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search products")} aria-label={t("Search products")} />
          </label>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("Sort")}>
            <option value="new">{t("Newest")}</option>
            <option value="asc">{t("Price: low to high")}</option>
            <option value="desc">{t("Price: high to low")}</option>
          </select>
          <button type="button" className="chip" aria-pressed={inStock} onClick={() => setInStock(!inStock)}>
            {t("In stock only")}
          </button>
        </div>
      </div>
      <div className="wrap" style={{ paddingBottom: 24 }}>
        {list.length ? (
          <LayoutGroup>
            <div className="grid">
              <AnimatePresence mode="popLayout">
                {list.map((c, i) => (
                  <motion.div key={c.key} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                    <ProductCard card={c} index={i} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </LayoutGroup>
        ) : (
          <div className="empty">
            <div className="empty-art">
              <Search />
            </div>
            <h3 style={{ fontSize: 26 }}>{t("No products match.")}</h3>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              {t("Clear filters")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
