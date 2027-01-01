"use client";
// A page of products with filters: the shop (/shop), one category
// (/categories/[id]) or one brand (/brands/[name]) - `lock` fixes that
// category or brand. Departments are tabs on a computer; the rest (category,
// the brands of that category, on sale / in stock, sort) is in Filters.jsx:
// select boxes in one line, or one Filters button on phones and tablets. The search box is a select: it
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
import { FilterButton, FilterSelects } from "./Filters";
import { Close, Search } from "./Icons";

function SkeletonCard() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-media shimmer" />
      <div className="shimmer" style={{ height: 14, width: "70%", borderRadius: 6 }} />
      <div className="shimmer" style={{ height: 14, width: "35%", borderRadius: 6 }} />
    </div>
  );
}

// What the filters offer. (An Invento app that isn't updated yet sends no
// brandNames: every brand is listed then.)
const metaOf = (d) => ({ total: d.total, pages: d.pages, categoryIds: d.allCategoryIds || d.categoryIds, ownCategoryIds: d.categoryIds, brandNames: d.brandNames });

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
  const [inStock, setInStock] = useState(!!initial.inStock);
  const [sort, setSort] = useState(initial.sort || "");
  const [page, setPage] = useState(first.page || 1);

  const [items, setItems] = useState(first.items);
  const [meta, setMeta] = useState(metaOf(first));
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
    setInStock(!!initial.inStock);
    setSort(initial.sort || "");
    setPage(first.page || 1);
    setItems(first.items);
    setMeta(metaOf(first));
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
      setMeta(metaOf(data));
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

  // Picking a category keeps the brand only if that category has it.
  useEffect(() => {
    if (!loading && brand && lock?.type !== "brand" && meta.brandNames && !meta.brandNames.includes(brand)) setBrand("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  const catIds = lock?.type === "brand" ? meta.ownCategoryIds : meta.categoryIds;
  const visibleCats = categories.filter((c) => c.id === cat || !catIds || catIds.includes(c.id));
  const visibleBrands = brands.filter((b) => b.name === brand || !meta.brandNames || meta.brandNames.includes(b.name));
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
  const pickTab = (name) => {
    (byRoom ? setRoom : setDept)(name);
    if (lock?.type !== "category") setCat("");
  };

  // The filters, as lists of choices.
  const one = (value, set, list) => list.map((o) => ({ ...o, on: value === o.value, pick: () => set(o.value) }));
  const show = (x = {}) => {
    setSale(!!x.sale);
    setInStock(!!x.stock);
    setOnlyNew(!!x.fresh);
    setFeatured(!!x.featured);
  };
  const shows = [
    { value: "", label: t("All products"), on: !sale && !inStock && !onlyNew && !featured, pick: () => show() },
    { value: "sale", label: t("On sale"), on: sale && !inStock, pick: () => show({ sale: true }) },
    { value: "stock", label: t("In stock only"), on: inStock && !sale, pick: () => show({ stock: true }) },
    { value: "both", label: t("On sale and in stock"), on: sale && inStock, pick: () => show({ sale: true, stock: true }) },
  ];
  // Only there when a menu link or a home section opened the page with them.
  const extras = [
    onlyNew && { value: "new", label: t("New arrivals"), on: true, pick: () => setOnlyNew(false) },
    featured && { value: "featured", label: t("Featured"), on: true, pick: () => setFeatured(false) },
  ].filter(Boolean);
  const groups = [
    tabs.length > 1 && {
      key: "tab",
      phoneOnly: true,
      label: byRoom ? t("Room") : t("Department"),
      options: one(tab, pickTab, [{ value: "", label: t("All") }, ...tabs.map((d) => ({ value: d.name, label: t(d.name) }))]),
    },
    lock?.type !== "category" && visibleCats.length > 1 && {
      key: "category",
      label: t("Category"),
      options: one(cat, setCat, [{ value: "", label: t("All"), title: t("All categories") }, ...visibleCats.map((c) => ({ value: c.id, label: c.name }))]),
    },
    lock?.type !== "brand" && brands.length > 1 && visibleBrands.length > 0 && {
      key: "brand",
      label: t("Brand"),
      options: one(brand, setBrand, [{ value: "", label: t("All"), title: t("All brands") }, ...visibleBrands.map((b) => ({ value: b.name, label: b.name }))]),
    },
    {
      key: "show",
      label: t("Show"),
      options: [
        { value: "sale", label: t("On sale"), on: sale, pick: () => setSale(!sale) },
        { value: "stock", label: t("In stock only"), on: inStock, pick: () => setInStock(!inStock) },
        ...extras,
      ],
      select: extras.length ? [...extras, ...shows.map((x) => ({ ...x, on: false }))] : shows,
    },
    {
      key: "sort",
      label: t("Sort"),
      options: one(!q && sort === "new" ? "" : sort, setSort, [
        { value: "", label: q ? t("Best match") : t("Newest") },
        ...(q ? [{ value: "new", label: t("Newest") }] : []),
        { value: "asc", label: t("Price: low to high") },
        { value: "desc", label: t("Price: high to low") },
      ]),
    },
  ].filter(Boolean);
  const active = [
    tab && { key: "tab", label: t(tab), off: () => pickTab("") },
    cat && lock?.type !== "category" && { key: "category", label: current?.name, off: () => setCat("") },
    brand && lock?.type !== "brand" && { key: "brand", label: brand, off: () => setBrand("") },
    sale && { key: "sale", label: t("On sale"), off: () => setSale(false) },
    inStock && { key: "stock", label: t("In stock only"), off: () => setInStock(false) },
    onlyNew && { key: "new", label: t("New arrivals"), off: () => setOnlyNew(false) },
    featured && { key: "featured", label: t("Featured"), off: () => setFeatured(false) },
  ].filter((x) => x && x.label);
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
        <div className="wrap tabs-wide">
          <Row small className="dept-tabs" role="tablist" aria-label={byRoom ? t("Rooms") : t("Departments")}>
            {[{ name: "" }, ...tabs].map((d) => (
              <button
                key={d.name || "all"}
                type="button"
                role="tab"
                aria-selected={tab === d.name}
                className="dept-tab"
                onClick={() => pickTab(d.name)}
              >
                {tab === d.name && <motion.span layoutId="dept-pill" className="dept-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span>{d.name ? t(d.name) : t("All")}</span>
              </button>
            ))}
          </Row>
        </div>
      )}
      <div className="toolbar">
        <div className="wrap shop-tools">
          <SearchSelect value={q} onSubmit={setQ} autoFocus={initial.focus} scope={lock ? { [lock.type]: lock.value } : {}} placeholder={lock ? t("Search in {0}", { 0: lock.label }) : undefined} />
          <FilterSelects groups={groups} />
          <FilterButton groups={groups} count={active.length} total={meta.total} onClear={reset} />
        </div>
      </div>
      {active.length > 0 && (
        <div className="wrap active-filters">
          {active.map((a) => (
            <button key={a.key} type="button" className="chip" onClick={a.off} aria-label={t("Remove {0}", { 0: a.label })}>
              {a.label} <Close />
            </button>
          ))}
          <button type="button" className="text-btn" onClick={reset}>
            {t("Clear filters")}
          </button>
        </div>
      )}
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
