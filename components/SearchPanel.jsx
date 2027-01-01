"use client";
// Search from anywhere: the header's search icon opens this panel. Results
// appear as you type (waiting 300 ms after the last key), straight from
// Invento - products with photo and price, plus matching brands,
// departments and categories. Enter (or "See all") opens the full results
// in the shop. Arrow keys move through the list; Escape closes.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { announce } from "@/components/PageLoading";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useSite } from "./Providers";
import { Price } from "./ProductCard";
import { Search, Close, Arrow } from "./Icons";
import { pic, SIZES } from "@/lib/img";

const DEBOUNCE = 300;

export default function SearchPanel({ open, onClose, categories = [], departments = [] }) {
  const { t } = useSite();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hi, setHi] = useState(-1);
  const input = useRef(null);
  const ctrl = useRef(null);

  useEffect(() => {
    if (!open) return;
    setHi(-1);
    const id = setTimeout(() => input.current?.focus(), 60);
    document.documentElement.style.overflow = "hidden";
    return () => {
      clearTimeout(id);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setData(null);
      setBusy(false);
      return;
    }
    setBusy(true);
    const id = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(term)}&limit=6`, { signal: c.signal });
        const body = await res.json();
        setData(body);
        setHi(-1);
      } catch (e) {
        if (e.name !== "AbortError") setData({ items: [], total: 0, matches: {} });
      } finally {
        if (ctrl.current === c) setBusy(false);
      }
    }, DEBOUNCE);
    return () => clearTimeout(id);
  }, [q]);

  const term = q.trim();
  const shortcuts = data
    ? [
        ...(data.matches?.brands || []).map((b) => ({ key: `b:${b.name}`, label: b.name, kind: t("Brand"), href: `/brands/${encodeURIComponent(b.name)}` })),
        ...(data.matches?.departments || []).map((d) => ({ key: `d:${d.name}`, label: d.name, kind: t("Department"), href: `/shop?department=${encodeURIComponent(d.name)}` })),
        ...(data.matches?.categories || []).map((c) => ({ key: `c:${c.id}`, label: c.name, kind: t("Category"), href: `/categories/${c.id}` })),
      ]
    : [];
  const rows = [...shortcuts.map((s) => ({ type: "link", ...s })), ...(data?.items || []).map((c) => ({ type: "product", key: c.key, card: c, href: `/p/${c.product.id}` }))];
  const allHref = `/shop?q=${encodeURIComponent(term)}`;

  const go = (href) => {
    onClose();
    setQ("");
    announce(href);
    router.push(href);
  };
  const onKey = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((i) => Math.min(i + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (hi >= 0 && rows[hi]) go(rows[hi].href);
      else if (term) go(allHref);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
          <motion.div
            className="search-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t("Search")}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="wrap search-panel-inner">
              <div className="search-box">
                <Search />
                <input
                  ref={input}
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={onKey}
                  placeholder={t("Search products, brands, categories")}
                  aria-label={t("Search products")}
                  role="combobox"
                  aria-expanded={rows.length > 0}
                  aria-controls="search-results"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                {busy && <span className="search-wait static" aria-hidden="true" />}
                <button type="button" className="icon-btn" onClick={onClose} aria-label={t("Close")}>
                  <Close />
                </button>
              </div>

              <div id="search-results" className="search-results" role="listbox">
                {!term && (
                  <div className="search-empty">
                    <p className="eyebrow">{t("Shop by")}</p>
                    <div className="chips" style={{ flexWrap: "wrap" }}>
                      {departments.map((d) => (
                        <button key={d.name} type="button" className="chip" onClick={() => go(`/shop?department=${encodeURIComponent(d.name)}`)}>
                          {d.name}
                        </button>
                      ))}
                      {categories.slice(0, 8).map((c) => (
                        <button key={c.id} type="button" className="chip" onClick={() => go(`/categories/${c.id}`)}>
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {term && data && rows.length === 0 && !busy && (
                  <p className="muted search-none">{t("Nothing matches “{0}”.", { 0: term })}</p>
                )}
                {rows.map((r, i) =>
                  r.type === "link" ? (
                    <Link key={r.key} href={r.href} onClick={onClose} className={`search-row search-link ${hi === i ? "on" : ""}`} role="option" aria-selected={hi === i} onMouseEnter={() => setHi(i)}>
                      <span className="suggest-kind">{r.kind}</span>
                      <span className="search-row-title">{r.label}</span>
                      <Arrow width={16} height={16} />
                    </Link>
                  ) : (
                    <Link key={r.key} href={r.href} onClick={onClose} className={`search-row ${hi === i ? "on" : ""}`} role="option" aria-selected={hi === i} onMouseEnter={() => setHi(i)}>
                      <span className="search-thumb">{r.card.product.images[0] ? <img {...pic(r.card.product.images[0], SIZES.thumb)} alt="" /> : null}</span>
                      <span className="search-row-main">
                        <span className="search-row-title">{r.card.product.title}</span>
                        <span className="search-row-sub">{[r.card.product.brand, r.card.product.category?.name].filter(Boolean).join(" · ")}</span>
                      </span>
                      <Price price={r.card.minPrice} compareAt={r.card.kind === "product" ? r.card.product.compareAt : null} from={r.card.minPrice !== r.card.maxPrice} />
                    </Link>
                  )
                )}
                {term && data?.total > 0 && (
                  <button type="button" className="btn btn-primary btn-block search-all" onClick={() => go(allHref)}>
                    {t("See all {0} results", { 0: data.total })} <Arrow width={16} height={16} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
