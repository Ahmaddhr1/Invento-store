"use client";
// A page of products with filters: the shop (/shop), one category
// (/categories/[id]) or one brand (/brands/[name]) - `lock` fixes that
// category or brand. Departments are tabs, categories are chips, there's a
// brand picker, sort and "in stock only". The search box is a select: it
// suggests products, brands and categories as you type; Enter filters the
// page. Products come from Invento a page at a time, with numbered pages
// (‹ 1 2 3 ›) kept in the address (?page=2) like every other filter.
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useSite } from "./Providers";
import Crumbs from "./Crumbs";
import Row from "./Row";
import ProductCard from "./ProductCard";
import SearchSelect from "./SearchSelect";
import Pagination from "./Pagination";
import { Search } from "./Icons";

function SkeletonCard() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-media shimmer" />
      <div className="shimmer" style={{ height: 14, width: "70%", borderRadius: 6 }} />
      <div className="shimmer" style={{ height: 14, width: "35%", borderRadius: 6 }} />
    </div>
  );
}

export default function ShopView({ categories, departments = [], rooms = [], brands = [], initial, first, pageSize = 24, lock = null, basePath = "/shop", head = null }) {
  const { t } = useSite();
  const [q, setQ] = useState(initial.q || "");
  const [cat, setCat] = useState(lock?.type === "category" ? lock.value : initial.category || "");
  const [dept, setDept] = useState(initial.department || "");
  const [room, setRoom] = useState(initial.room || "");
  const [brand, setBrand] = useState(lock?.type === "brand" ? lock.value : initial.brand || "");
  const [sale, setSale] = useState(!!initial.sale);
  const [onlyNew, setOnlyNew] = useState(!!initial.new);
  const [featured, setFeatured] = useState(!!initial.featured);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState(initial.sort || "");
  const [page, setPage] = useState(first.page || 1);

  const [items, setItems] = useState(first.items);
  const [meta, setMeta] = useState({ total: first.total, pages: first.pages, categoryIds: first.categoryIds });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const abort = useRef(null);
  const served = useRef(null); // the server's products these filters came with
  const [seen, setSeen] = useState(first);

  // A menu link to this same page (Women -> Men): the server sends new
  // filters and products, so take them over.
  if (seen !== first) {
    setSeen(first);
    setQ(initial.q || "");
    setCat(lock?.type === "category" ? lock.value : initial.category || "");
    setDept(initial.department || "");
    setRoom(initial.room || "");
    setBrand(lock?.type === "brand" ? lock.value : initial.brand || "");
    setSale(!!initial.sale);
    setOnlyNew(!!initial.new);
    setFeatured(!!initial.featured);
    setInStock(false);
    setSort(initial.sort || "");
    setPage(first.page || 1);
    setItems(first.items);
    setMeta({ total: first.total, pages: first.pages, categoryIds: first.categoryIds });
  }

  const filters = useMemo(
    () => ({ q, category: cat, department: dept, room, brand, sale: sale ? 1 : "", new: onlyNew ? 1 : "", featured: featured ? 1 : "", inStock: inStock ? 1 : "", sort }),
    [q, cat, dept, room, brand, sale, onlyNew, featured, inStock, sort]
  );
  // The address shows what the shopper chose (not the fixed category/brand of this page).
  const addressOf = (p) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) {
      if (v === "" || v == null) continue;
      if (lock && k === (lock.type === "category" ? "category" : "brand")) continue;
      sp.set(k, String(v));
    }
    if (p > 1) sp.set("page", String(p));
    return `${basePath}${sp.toString() ? `?${sp}` : ""}`;
  };

  const load = async (p) => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setLoading(true);
    setFailed(false);
    try {
      const sp = new URLSearchParams();
      for (const [k, v] of Object.entries({ ...filters, page: p, limit: pageSize })) if (v !== "" && v != null) sp.set(k, String(v));
      const res = await fetch(`/api/products?${sp}`, { signal: ctrl.signal });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setItems(data.items);
      setMeta({ total: data.total, pages: data.pages, categoryIds: data.categoryIds });
      setPage(data.page);
    } catch (e) {
      if (e.name !== "AbortError") setFailed(true);
    } finally {
      if (abort.current === ctrl) setLoading(false);
    }
  };

  // New filters: back to page 1.
  useEffect(() => {
    if (served.current !== first) {
      served.current = first;
      abort.current?.abort();
      setLoading(false);
      return;
    }
    window.history.replaceState(null, "", addressOf(1));
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, first]);

  const goPage = (p) => {
    window.history.pushState(null, "", addressOf(p));
    load(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // Browser back / forward between pages.
  useEffect(() => {
    const onPop = () => {
      const p = parseInt(new URLSearchParams(window.location.search).get("page"), 10) || 1;
      load(p);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const visibleCats = useMemo(() => (dept || room || brand || q ? categories.filter((c) => meta.categoryIds?.includes(c.id)) : categories), [categories, dept, room, brand, q, meta.categoryIds]);
  const current = categories.find((c) => c.id === cat);
  const title =
    [dept && t(dept), room && t(room), lock?.type === "category" ? null : current?.name, lock?.type === "brand" ? null : brand].filter(Boolean).join(" · ") ||
    (q ? t("Results for “{0}”", { 0: q }) : sale ? t("On sale") : onlyNew ? t("New arrivals") : featured ? t("Featured") : t("Products"));
  const reset = () => {
    setQ("");
    if (lock?.type !== "category") setCat("");
    setDept("");
    setRoom("");
    if (lock?.type !== "brand") setBrand("");
    setSale(false);
    setOnlyNew(false);
    setFeatured(false);
    setInStock(false);
  };
  // Tabs on top: departments (clothing) or rooms (furniture).
  const byRoom = departments.length < 2 && rooms.length > 1;
  const tabs = byRoom ? rooms : departments;
  const tab = byRoom ? room : dept;
  const from = meta.total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(meta.total, page * pageSize);

  const base = t("Products");
  const trail = lock
    ? [lock.type === "category" ? { label: "Categories", href: "/categories" } : { label: "Brands", href: "/brands" }, { label: lock.label }]
    : [{ label: "Products", href: "/shop" }, title !== base && { label: title }];

  return (
    <>
      <Crumbs items={trail} />
      {head || (
        <section className="shop-head">
          <div className="wrap">
            <h1>{title}</h1>
            <p className="muted shop-count" aria-live="polite">{meta.total === 1 ? t("1 product") : t("{0} products", { 0: meta.total })}</p>
          </div>
        </section>
      )}
      {tabs.length > 1 && (
        <div className="wrap">
          <Row small className="dept-tabs" role="tablist" aria-label={byRoom ? t("Rooms") : t("Departments")}>
            {[{ name: "" }, ...tabs].map((d) => (
              <button
                key={d.name || "all"}
                type="button"
                role="tab"
                aria-selected={tab === d.name}
                className="dept-tab"
                onClick={() => {
                  (byRoom ? setRoom : setDept)(d.name);
                  if (lock?.type !== "category") setCat("");
                }}
              >
                {tab === d.name && <motion.span layoutId="dept-pill" className="dept-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span>{d.name ? t(d.name) : t("All")}</span>
              </button>
            ))}
          </Row>
        </div>
      )}
      <div className="wrap shop-tools">
        <SearchSelect value={q} onSubmit={setQ} autoFocus={initial.focus} scope={lock ? { [lock.type]: lock.value } : {}} placeholder={lock ? t("Search in {0}", { 0: lock.label }) : undefined} />
        {brands.length > 1 && lock?.type !== "brand" && (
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
      </div>
      <div className="toolbar">
        <div className="wrap toolbar-row">
          <Row small className="chips" role="toolbar">
            {lock?.type !== "category" && (
              <>
                <button type="button" className="chip" aria-pressed={!cat && !sale && !onlyNew && !featured} onClick={() => { setCat(""); setSale(false); setOnlyNew(false); setFeatured(false); }}>
                  {t("All")}
                </button>
                {visibleCats.map((c) => (
                  <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? "" : c.id)}>
                    {c.name}
                  </button>
                ))}
              </>
            )}
            <button type="button" className="chip" aria-pressed={sale} onClick={() => setSale(!sale)}>
              {t("On sale")}
            </button>
            <button type="button" className="chip" aria-pressed={inStock} onClick={() => setInStock(!inStock)}>
              {t("In stock only")}
            </button>
          </Row>
        </div>
      </div>
      <div className="wrap" style={{ paddingBottom: 24 }}>
        {items.length ? (
          <div className={`grid ${loading ? "is-loading" : ""}`} aria-busy={loading}>
            {items.map((c, i) => (
              <ProductCard key={c.key} card={c} index={i} />
            ))}
          </div>
        ) : loading ? (
          <div className="grid">{Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}</div>
        ) : (
          <div className="empty">
            <div className="empty-art">
              <Search />
            </div>
            <h3 style={{ fontSize: 26 }}>{failed ? t("Something went wrong. Please try again.") : t("No products match.")}</h3>
            <button type="button" className="btn btn-ghost" onClick={failed ? () => load(page) : reset}>
              {failed ? t("Try again") : t("Clear filters")}
            </button>
          </div>
        )}
        <Pagination page={page} pages={meta.pages} total={meta.total} from={from} to={to} onPage={goPage} />
      </div>
    </>
  );
}
