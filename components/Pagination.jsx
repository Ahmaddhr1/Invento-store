"use client";
// ‹ 1 2 3 … 9 › - numbered pages. With `hrefFor(page)` the numbers are
// real links (shareable, crawlable); with `onPage` they're buttons.
import Link from "@/components/Link";
import { useSite } from "./Providers";
import { ChevronLeft, ChevronRight } from "./Icons";

function pagesAround(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  if (page <= 3) [2, 3, 4].forEach((p) => p <= pages && set.add(p));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((p) => p >= 1 && set.add(p));
  const list = [...set].sort((a, b) => a - b);
  const out = [];
  list.forEach((p, i) => {
    if (i && p - list[i - 1] > 1) out.push("…" + p);
    out.push(p);
  });
  return out;
}

export default function Pagination({ page, pages, total, from, to, onPage, hrefFor: hrefFn, linkBase }) {
  // linkBase ("/brands") makes real links: /brands, /brands?page=2...
  const hrefFor = hrefFn || (linkBase ? (p) => (p > 1 ? `${linkBase}${linkBase.includes("?") ? "&" : "?"}page=${p}` : linkBase) : null);
  const { t, lang } = useSite();
  if (pages <= 1) return null;
  const rtl = lang === "ar";
  const Item = ({ p, children, label, current, disabled }) => {
    const cls = `page-btn ${current ? "on" : ""}`;
    if (disabled) return <span className={`${cls} off`} aria-hidden="true">{children}</span>;
    if (hrefFor)
      return (
        <Link href={hrefFor(p)} className={cls} aria-label={label} aria-current={current ? "page" : undefined} scroll={false} onClick={() => onPage?.(p)}>
          {children}
        </Link>
      );
    return (
      <button type="button" className={cls} aria-label={label} aria-current={current ? "page" : undefined} onClick={() => onPage(p)}>
        {children}
      </button>
    );
  };
  return (
    <nav className="pager" aria-label={t("Pages")}>
      {total != null && <p className="muted pager-note">{t("{0}–{1} of {2}", { 0: from, 1: to, 2: total })}</p>}
      <div className="pager-row">
        <Item p={page - 1} label={t("Previous page")} disabled={page <= 1}>
          {rtl ? <ChevronRight width={18} height={18} /> : <ChevronLeft width={18} height={18} />}
        </Item>
        {pagesAround(page, pages).map((p) =>
          typeof p === "string" ? (
            <span key={p} className="page-gap">…</span>
          ) : (
            <Item key={p} p={p} label={t("Page {0}", { 0: p })} current={p === page}>
              {p}
            </Item>
          )
        )}
        <Item p={page + 1} label={t("Next page")} disabled={page >= pages}>
          {rtl ? <ChevronLeft width={18} height={18} /> : <ChevronRight width={18} height={18} />}
        </Item>
      </div>
    </nav>
  );
}
