"use client";
// Shop: departments (Women / Men / Kids...) as tabs, categories as chips, a
// brand picker, search, sort and "in stock only".
// Products come a page at a time from Invento: the first page arrives with
// the page, the next ones load by themselves as you near the bottom (or
// with "Load more"). Search waits until you stop typing (350 ms), then asks
// Invento, which looks through names, brands, categories, departments, tags,
// descriptions and sizes/colors. Every filter is kept in the address, so a
// filtered page can be shared.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useSite } from "./Providers";
import ProductCard from "./ProductCard";
import { Search, Close, ArrowUpRight } from "./Icons";

const DEBOUNCE = 350;

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

function SkeletonCard() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-media shimmer" />
      <div className="shimmer" style={{ height: 14, width: "70%", borderRadius: 6 }} />
      <div className="shimmer" style={{ height: 14, width: "35%", borderRadius: 6 }} />
    </div>
  );
}

export default function ShopView({ categories, departments = [], brands = [], initial, first, pageSize = 24 }) {
  const { t } = useSite();
  const [typed, setTyped] = useState(initial.q);
  const q = useDebounced(typed, DEBOUNCE).trim();
  const [cat, setCat] = useState(initial.category);
  const [dept, setDept] = useState(initial.department || "");
  const [brand, setBrand] = useState(initial.brand || "");
  const [sale, setSale] = useState(!!initial.sale);
  const [onlyNew, setOnlyNew] = useState(!!initial.new);
  const [featured, setFeatured] = useState(!!initial.featured);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState(initial.sort || "");

  const [items, setItems] = useState(first.items);
  const [meta, setMeta] = useState({ total: first.total, page: first.page, pages: first.pages, categoryIds: first.categoryIds, matches: first.matches });
  const [loading, setLoading] = useState(false); // replacing the list (new filters)
  const [more, setMore] = useState(false); // adding the next page
  const [failed, setFailed] = useState(false);
  const searchRef = useRef(null);
  const sentinel = useRef(null);
  const abort = useRef(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (initial.focus) searchRef.current?.focus();
  }, [initial.focus]);

  const params = useMemo(
    () => ({ q, category: cat, department: dept, brand, sale: sale ? 1 : "", new: onlyNew ? 1 : "", featured: featured ? 1 : "", inStock: inStock ? 1 : "", sort }),
    [q, cat, dept, brand, sale, onlyNew, featured, inStock, sort]
  );
  const qs = (extra) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...extra })) if (v !== "" && v !== undefined && v !== null) sp.set(k, String(v));
    return sp.toString();
  };

  const load = useCallback(
    async (page) => {
      abort.current?.abort();
      const ctrl = new AbortController();
      abort.current = ctrl;
      page === 1 ? setLoading(true) : setMore(true);
      setFailed(false);
      try {
        const res = await fetch(`/api/products?${qs({ page, limit: pageSize })}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setItems((prev) => (page === 1 ? data.items : [...prev, ...data.items.filter((c) => !prev.some((p) => p.key === c.key))]));
        setMeta({ total: data.total, page: data.page, pages: data.pages, categoryIds: data.categoryIds, matches: data.matches });
      } catch (e) {
        if (e.name !== "AbortError") setFailed(true);
      } finally {
        if (abort.current === ctrl) {
          setLoading(false);
          setMore(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params, pageSize]
  );

  // New filters / search: start again from page 1 (the first render already
  // has it from the server).
  useEffect(() => {
    const sp = new URLSearchParams(qs({}));
    for (const k of ["sort"]) if (!sp.get(k)) sp.delete(k);
    window.history.replaceState(null, "", `/shop${sp.toString() ? `?${sp}` : ""}`);
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const hasMore = meta.page < meta.pages;
  // Load the next page a little before the bottom is reached.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && !loading && !more && load(meta.page + 1), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, more, meta.page, load]);

  // Inside a department / brand / search, only the categories that have something.
  const visibleCats = useMemo(() => (dept || brand || q ? categories.filter((c) => meta.categoryIds?.includes(c.id)) : categories), [categories, dept, brand, q, meta.categoryIds]);
  const current = categories.find((c) => c.id === cat);
  const title = [dept, current?.name, brand].filter(Boolean).join(" · ") || (q ? t("Results for “{0}”", { 0: q }) : sale ? t("On sale") : onlyNew ? t("New arrivals") : featured ? t("Featured") : t("All products"));
  const suggestions = q ? [...(meta.matches?.departments || []).map((d) => ({ kind: "department", ...d })), ...(meta.matches?.brands || []).map((b) => ({ kind: "brand", ...b })), ...(meta.matches?.categories || []).map((c) => ({ kind: "category", ...c }))] : [];
  const reset = () => {
    setTyped("");
    setCat("");
    setDept("");
    setBrand("");
    setSale(false);
    setOnlyNew(false);
    setFeatured(false);
    setInStock(false);
  };
  const pick = (s) => {
    setTyped("");
    if (s.kind === "department") setDept(s.name);
    if (s.kind === "brand") setBrand(s.name);
    if (s.kind === "category") setCat(s.id);
  };

  return (
    <>
      <section className="shop-head">
        <div className="wrap">
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {meta.total === 1 ? t("1 product") : t("{0} products", { 0: meta.total })}
          </motion.p>
          <AnimatePresence mode="wait">
            <motion.h1 key={title} style={{ marginTop: 10 }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
              {title}
            </motion.h1>
          </AnimatePresence>
          {departments.length > 1 && (
            <div className="dept-tabs" role="tablist" aria-label={t("Departments")}>
              {[{ name: "" }, ...departments].map((d) => (
                <button
                  key={d.name || "all"}
                  type="button"
                  role="tab"
                  aria-selected={dept === d.name}
                  className="dept-tab"
                  onClick={() => {
                    setDept(d.name);
                    setCat("");
                  }}
                >
                  {dept === d.name && <motion.span layoutId="dept-pill" className="dept-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span>{d.name || t("All")}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <div className="toolbar">
        <div className="wrap toolbar-row">
          <div className="chips" role="toolbar">
            <button type="button" className="chip" aria-pressed={!cat && !sale && !onlyNew && !featured} onClick={() => { setCat(""); setSale(false); setOnlyNew(false); setFeatured(false); }}>
              {t("All")}
            </button>
            {visibleCats.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? "" : c.id)}>
                {c.name}
              </button>
            ))}
            <button type="button" className="chip" aria-pressed={sale} onClick={() => setSale(!sale)}>
              {t("On sale")}
            </button>
          </div>
          <label className="field-search">
            <Search />
            <input ref={searchRef} type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t("Search products, brands, categories")} aria-label={t("Search products")} enterKeyHint="search" />
            {typed && (
              <button type="button" className="search-clear" onClick={() => setTyped("")} aria-label={t("Clear")}>
                <Close width={14} height={14} />
              </button>
            )}
            {typed !== q && <span className="search-wait" aria-hidden="true" />}
          </label>
          {brands.length > 1 && (
            <select className="select" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label={t("Brand")}>
              <option value="">{t("All brands")}</option>
              {brands.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("Sort")}>
            <option value="">{q ? t("Best match") : t("Newest")}</option>
            {q && <option value="new">{t("Newest")}</option>}
            <option value="asc">{t("Price: low to high")}</option>
            <option value="desc">{t("Price: high to low")}</option>
          </select>
          <button type="button" className="chip" aria-pressed={inStock} onClick={() => setInStock(!inStock)}>
            {t("In stock only")}
          </button>
        </div>
      </div>
      <div className="wrap" style={{ paddingBottom: 24 }}>
        <AnimatePresence>
          {suggestions.length > 0 && (
            <motion.div className="suggest" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span className="muted">{t("Jump to")}</span>
              {suggestions.map((s) => (
                <button key={`${s.kind}:${s.id}`} type="button" className="chip suggest-chip" onClick={() => pick(s)}>
                  <span className="suggest-kind">{t(s.kind === "brand" ? "Brand" : s.kind === "department" ? "Department" : "Category")}</span>
                  {s.name}
                  <ArrowUpRight width={14} height={14} />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {items.length ? (
          <div className={`grid ${loading ? "is-loading" : ""}`} aria-busy={loading}>
            {items.map((c, i) => (
              <ProductCard key={c.key} card={c} index={i % pageSize} />
            ))}
            {more && Array.from({ length: 4 }, (_, i) => <SkeletonCard key={`s${i}`} />)}
          </div>
        ) : loading ? (
          <div className="grid">{Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}</div>
        ) : (
          <div className="empty">
            <div className="empty-art">
              <Search />
            </div>
            <h3 style={{ fontSize: 26 }}>{failed ? t("Something went wrong. Please try again.") : t("No products match.")}</h3>
            <button type="button" className="btn btn-ghost" onClick={failed ? () => load(1) : reset}>
              {failed ? t("Try again") : t("Clear filters")}
            </button>
          </div>
        )}
        <div ref={sentinel} aria-hidden="true" />
        {hasMore && items.length > 0 && (
          <div className="load-more">
            <p className="muted">{t("Showing {0} of {1}", { 0: items.length, 1: meta.total })}</p>
            <div className="load-bar"><span style={{ width: `${Math.round((items.length / Math.max(1, meta.total)) * 100)}%` }} /></div>
            <button type="button" className="btn btn-ghost" disabled={more} onClick={() => load(meta.page + 1)}>
              {more ? t("Loading…") : t("Load more")}
            </button>
          </div>
        )}
        {failed && items.length > 0 && (
          <p className="muted" style={{ textAlign: "center" }}>
            {t("Something went wrong. Please try again.")}{" "}
            <button type="button" className="link" onClick={() => load(meta.page + 1)}>{t("Try again")}</button>
          </p>
        )}
        {!hasMore && items.length > pageSize && <p className="muted end-note">{t("That's everything.")} <Link href="/" className="link">{t("Back to home")}</Link></p>}
      </div>
    </>
  );
}
