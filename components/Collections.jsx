// "All categories" / "All brands" pages: a grid of tiles, 24 per page.
import Link from "next/link";
import { Reveal } from "./Sections";
import Pagination from "./Pagination";
import { Arrow, ArrowUpRight } from "./Icons";
import { pic, SIZES } from "@/lib/img";

export const PER_PAGE = 24;

export function pageOf(list, page) {
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const p = Math.min(pages, Math.max(1, page || 1));
  return { page: p, pages, items: list.slice((p - 1) * PER_PAGE, p * PER_PAGE), from: list.length ? (p - 1) * PER_PAGE + 1 : 0, to: Math.min(list.length, p * PER_PAGE) };
}

export function CollectionHead({ eyebrow, title, sub, image }) {
  return (
    <section className={`collection-head ${image ? "has-image" : ""}`}>
      {image && (
        <div className="collection-cover">
          <img {...pic(image, SIZES.full)} alt="" />
        </div>
      )}
      <div className="wrap">
        <Reveal y={14}>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <Reveal y={18} delay={0.05}>
          <h1>{title}</h1>
        </Reveal>
        {sub && (
          <Reveal y={14} delay={0.1}>
            <p className="muted collection-sub">{sub}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function CategoryTiles({ items, countLabel }) {
  return (
    <div className="tiles-grid">
      {items.map((c, i) => (
        <Reveal key={c.id} delay={(i % 4) * 0.05}>
          <Link href={c.href} className="cat tile" style={{ display: "block" }}>
            {c.image && <img {...pic(c.image, SIZES.card)} alt="" loading="lazy" />}
            <span className="cat-label">
              <span>
                <h3>{c.name}</h3>
                <span style={{ fontSize: 13, opacity: 0.85 }}>{countLabel(c.count)}</span>
              </span>
              <span className="cat-arrow">
                <Arrow width={18} height={18} />
              </span>
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export function BrandTiles({ items, countLabel }) {
  return (
    <div className="brand-grid">
      {items.map((b, i) => (
        <Reveal key={b.name} delay={(i % 4) * 0.05}>
          <Link href={`/brands/${encodeURIComponent(b.name)}`} className="brand-card">
            <span className="brand-photo">{b.image ? <img {...pic(b.image, SIZES.thumb)} alt="" loading="lazy" /> : <span>{b.name.slice(0, 1)}</span>}</span>
            <span className="brand-name">{b.name}</span>
            <span className="brand-count">{countLabel(b.count)}</span>
            <span className="brand-arrow">
              <ArrowUpRight width={16} height={16} />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export function PagedLinks({ page, pages, from, to, total, base }) {
  return <Pagination page={page} pages={pages} from={from} to={to} total={total} linkBase={base} />;
}
