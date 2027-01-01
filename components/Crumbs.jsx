"use client";
// Where you are, like in Invento: Home > Categories > Juices > this product.
// items: [{ label, href }] after Home; the last one is this page. Our own
// words ("Products") are translated, names stay as the shop wrote them.
import Link from "@/components/Link";
import { useSite } from "./Providers";
import { ChevronRight } from "./Icons";

export default function Crumbs({ items }) {
  const { t } = useSite();
  const list = [{ label: "Home", href: "/" }, ...items.filter(Boolean)];
  return (
    <nav className="wrap trail" aria-label={t("You are here")}>
      <ol>
        {list.map((c, i) => (
          <li key={i}>
            {i > 0 && <ChevronRight width={14} height={14} aria-hidden="true" />}
            {i < list.length - 1 ? <Link href={c.href}>{t(c.label)}</Link> : <span aria-current="page">{t(c.label)}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
