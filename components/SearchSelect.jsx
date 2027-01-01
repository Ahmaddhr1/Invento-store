"use client";
// The shop's search box as a select: type and a list drops down with
// matching products (photo, name, price) and brands / departments /
// categories. Pick one to open it; Enter (or "Show all results") filters
// the page instead. Arrow keys move, Escape closes.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { announce } from "@/components/PageLoading";
import { useRouter } from "next/navigation";
import { useSite } from "./Providers";
import { Price } from "./ProductCard";
import { Search, Close, Arrow } from "./Icons";
import { pic, SIZES } from "@/lib/img";
import { useLiveSearch, shortcutsOf } from "@/lib/useLiveSearch";

export default function SearchSelect({ value, onSubmit, scope = {}, placeholder, autoFocus }) {
  const { t } = useSite();
  const router = useRouter();
  const [text, setText] = useState(value || "");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const box = useRef(null);
  const input = useRef(null);
  const { data, busy } = useLiveSearch(open ? text : "", { limit: 5, scope });

  useEffect(() => setText(value || ""), [value]);
  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const term = text.trim();
  const rows = [
    ...shortcutsOf(data, t).map((s) => ({ type: "link", ...s })),
    ...(data?.items || []).map((c) => ({ type: "product", key: c.key, card: c, href: `/p/${c.product.id}` })),
  ];
  const submit = (q) => {
    setOpen(false);
    setHi(-1);
    onSubmit(q.trim());
  };
  const go = (href) => {
    setOpen(false);
    announce(href);
    router.push(href);
  };
  const onKey = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHi((i) => Math.min(i + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && hi >= 0 && rows[hi]) go(rows[hi].href);
      else submit(text);
    }
  };
  const showList = open && term && (rows.length > 0 || (data && !busy));

  return (
    <div className="search-select field-search" ref={box}>
      <Search />
      <input
        ref={input}
        type="search"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setHi(-1);
          if (!e.target.value.trim() && value) submit("");
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
        placeholder={placeholder || t("Search products, brands, categories")}
        aria-label={t("Search products")}
        role="combobox"
        aria-expanded={!!showList}
        aria-autocomplete="list"
        autoComplete="off"
        enterKeyHint="search"
      />
      {busy && open && <span className="search-wait" aria-hidden="true" />}
      {text && (
        <button type="button" className="search-clear" onClick={() => { setText(""); submit(""); }} aria-label={t("Clear")}>
          <Close width={14} height={14} />
        </button>
      )}
      {showList && (
        <div className="select-drop" role="listbox">
          {rows.length === 0 && <p className="muted select-none">{t("Nothing matches “{0}”.", { 0: term })}</p>}
          {rows.map((r, i) =>
            r.type === "link" ? (
              <Link key={r.key} href={r.href} onClick={() => setOpen(false)} className={`select-row ${hi === i ? "on" : ""}`} role="option" aria-selected={hi === i} onMouseEnter={() => setHi(i)}>
                <span className="suggest-kind">{r.kind}</span>
                <span className="select-title">{r.label}</span>
                <Arrow width={14} height={14} />
              </Link>
            ) : (
              <Link key={r.key} href={r.href} onClick={() => setOpen(false)} className={`select-row ${hi === i ? "on" : ""}`} role="option" aria-selected={hi === i} onMouseEnter={() => setHi(i)}>
                <span className="select-thumb">{r.card.product.images[0] ? <img {...pic(r.card.product.images[0], SIZES.thumb)} alt="" /> : null}</span>
                <span className="select-title">{r.card.product.title}</span>
                <Price price={r.card.minPrice} from={r.card.minPrice !== r.card.maxPrice} />
              </Link>
            )
          )}
          {data?.total > 0 && (
            <button type="button" className="select-all" onMouseDown={(e) => e.preventDefault()} onClick={() => submit(text)}>
              {t("Show all {0} results", { 0: data.total })} <Arrow width={14} height={14} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
