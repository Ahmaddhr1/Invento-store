"use client";
// Sticky header. On computers each menu entry (Women, Phones, Bedroom...)
// opens a panel with its categories and brands; on phones the same
// entries open with a + inside a sliding menu. The cart icon bumps when
// something is added.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useCart, useSite } from "./Providers";
import { Bag, ChevronDown, Close, Menu, Search, ArrowUpRight, WhatsApp, Phone, Plus } from "./Icons";
import CartDrawer from "./CartDrawer";
import SearchPanel from "./SearchPanel";
import { groupsOf, labelOf } from "@/lib/menu";
import { pic, SIZES } from "@/lib/img";

const MAX_TOP = 5; // entries on the bar; the rest go under "More"

export default function Header({ menu: entries = [], categories = [], departments = [], brands = [], hasSale = false }) {
  const { site, t } = useSite();
  const { count, setOpen } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [openKey, setOpenKey] = useState(null);
  const bump = useAnimationControls();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setMenu(false);
    setOpenKey(null);
    setSearching(false);
    setPanel(null);
  }, [pathname]);
  // The panel opens after a short rest on a link (so crossing the bar
  // doesn't flash panels) and closes a moment after the pointer leaves.
  const [panel, setPanel] = useState(null);
  const timer = useRef(null);
  const showPanel = useCallback((key, wait) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPanel(key), wait);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!panel) return;
    const onKey = (e) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);
  // "/" opens search from anywhere (like big shops do), unless typing in a field.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !/input|textarea|select/i.test(e.target.tagName)) {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);
  useEffect(() => {
    if (count) bump.start({ scale: [1, 1.25, 0.95, 1], transition: { duration: 0.5 } });
  }, [count, bump]);

  const top = entries.length > MAX_TOP + 1 ? entries.slice(0, MAX_TOP) : entries;
  const rest = entries.slice(top.length);
  const showBrands = site.menu?.brands !== false;
  const showSale = hasSale && site.menu?.sale !== false;
  const nav = [
    ...top.map((e) => ({ key: `${e.type}:${e.id}`, href: e.href, label: labelOf(e, t), image: e.image, sale: e.sale && e.type !== "category" ? `${e.href}&sale=1` : null, groups: groupsOf(e, t) })),
    rest.length > 0 && { key: "more", label: t("More"), groups: [{ key: "more", title: "", wide: true, items: rest.map((e) => ({ href: e.href, label: labelOf(e, t) })) }] },
    showBrands && brands.length > 2 && { key: "brands", href: "/brands", label: t("Brands"), groups: [{ key: "brands", title: "", wide: true, items: brands.slice(0, 16).map((b) => ({ href: `/brands/${encodeURIComponent(b.name)}`, label: b.name })) }] },
    showSale && { key: "sale", href: "/shop?sale=1", label: t("Sale"), hot: true, groups: [] },
  ].filter(Boolean);
  const openPanel = nav.find((n) => n.key === panel && n.groups.length);
  const wa = site.contact?.whatsapp?.replace(/\D/g, "");
  // Phone menu: plain links, and sections that open with a + to show
  // what's inside (same size and style as the plain rows).
  const NAMES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", whatsapp: "WhatsApp", website: "Website", map: "Map" };
  const social = (site.links || []).filter((l) => l.url && l.type !== "page" && l.type !== "phone" && l.type !== "email");
  const pages = site.pages || [];
  const sections = [
    { key: "home", label: t("Home"), href: "/" },
    { key: "shop", label: t("All products"), href: "/shop" },
    ...entries.map((e) => {
      const groups = groupsOf(e, t);
      const label = labelOf(e, t);
      if (!groups.length) return { key: `${e.type}:${e.id}`, label, href: e.href };
      const items = groups.flatMap((g) => [...(groups.length > 1 ? [{ heading: g.title }] : []), ...g.items]);
      return { key: `${e.type}:${e.id}`, label, href: e.href, items };
    }),
    showBrands && brands.length > 1 && { key: "brands", label: t("Brands"), href: "/brands", items: brands.slice(0, 8).map((b) => ({ href: `/brands/${encodeURIComponent(b.name)}`, label: b.name })) },
    showSale && { key: "sale", label: t("Sale"), href: "/shop?sale=1" },
    pages.length > 1 && { key: "pages", label: t("Pages"), items: pages.map((p) => ({ href: `/pages/${p.slug}`, label: p.title })) },
    pages.length === 1 && { key: "page", label: pages[0].title, href: `/pages/${pages[0].slug}` },
    social.length > 0 && { key: "follow", label: t("Follow"), items: social.map((l) => ({ href: l.url, label: l.label || t(NAMES[l.type] || "Website"), external: true })) },
  ].filter(Boolean);
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";

  return (
    <>
      {site.announcement && <div className="announce">{site.announcement}</div>}
      <header className={`header ${scrolled ? "scrolled" : ""}`}>
        <div className="wrap header-inner">
          <button type="button" className="icon-btn burger" onClick={() => setMenu(true)} aria-label={t("Open menu")}>
            <Menu />
          </button>
          <Link href="/" className="brand" aria-label={site.name}>
            {site.logo ? <img {...pic(site.logo, SIZES.thumb)} alt="" /> : null}
            <span>{site.name}</span>
          </Link>
          <nav className="nav" aria-label={t("Menu")} onMouseLeave={() => showPanel(null, 160)}>
            <Link href="/shop" className="nav-link" aria-current={pathname === "/shop" ? "page" : undefined} onMouseEnter={() => showPanel(null, 80)}>
              {t("Shop")}
            </Link>
            {nav.map((n) => (
              <span key={n.key} className={`nav-item ${openPanel?.key === n.key ? "open" : ""}`} onMouseEnter={() => showPanel(n.groups.length ? n.key : null, panel ? 60 : 120)}>
                {n.href && (
                  <Link href={n.href} className={`nav-link ${n.hot ? "hot" : ""}`} onClick={() => showPanel(null, 0)}>
                    {n.label}
                  </Link>
                )}
                {n.groups.length > 0 && (
                  <button type="button" className="nav-more" aria-expanded={openPanel?.key === n.key} aria-controls="nav-panel" aria-label={n.href ? t("Show {0} menu", { 0: n.label }) : undefined} onClick={() => showPanel(openPanel?.key === n.key ? null : n.key, 0)}>
                    {!n.href && <span className="nav-link">{n.label}</span>}
                    <ChevronDown />
                  </button>
                )}
              </span>
            ))}
          </nav>
          <div className="header-actions">
            <button type="button" className="icon-btn" onClick={() => setSearching(true)} aria-label={t("Search")} aria-haspopup="dialog">
              <Search />
            </button>
            <motion.button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label={t("Open cart")} animate={bump}>
              <Bag />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span className="bubble" key={count} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
        {openPanel && (
          <div id="nav-panel" className="nav-panel" onMouseEnter={() => showPanel(openPanel.key, 0)} onMouseLeave={() => showPanel(null, 160)}>
            <div className="wrap nav-panel-inner" key={openPanel.key}>
              <div className="nav-groups">
                {openPanel.groups.map((g) => (
                  <div key={g.key} className={`nav-group ${g.wide || g.items.length > 6 ? "wide" : ""}`}>
                    {g.title && <p className="nav-title">{g.title}</p>}
                    <ul>
                      {g.items.map((it) => (
                        <li key={it.href}>
                          <Link href={it.href} onClick={() => showPanel(null, 0)}>
                            {it.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {openPanel.sale && (
                  <div className="nav-foot">
                    <Link href={openPanel.sale} className="link hot" onClick={() => showPanel(null, 0)}>
                      {t("On sale")}
                    </Link>
                  </div>
                )}
              </div>
              {openPanel.image && (
                <Link href={openPanel.href} className="nav-photo" tabIndex={-1} aria-hidden="true" onClick={() => showPanel(null, 0)}>
                  <img {...pic(openPanel.image, SIZES.card)} alt="" />
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
      {openPanel && <div className="nav-scrim" aria-hidden="true" />}

      <AnimatePresence>
        {menu && (
          <>
            <motion.div className="scrim" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
            <motion.aside
              className="sheet sheet-start"
              role="dialog"
              aria-modal="true"
              aria-label={t("Menu")}
              initial={{ x: rtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: rtl ? "100%" : "-100%" }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="sheet-head">
                <span className="brand" style={{ fontSize: 21 }}>{site.name}</span>
                <button type="button" className="icon-btn" onClick={() => setMenu(false)} aria-label={t("Close")}>
                  <Close />
                </button>
              </div>
              <div className="sheet-body">
                <nav className="menu-links">
                  {sections.map((sec) => (
                    <div key={sec.key}>
                      {sec.items ? (
                        <div className={`menu-group ${openKey === sec.key ? "open" : ""}`}>
                          {sec.href ? (
                            // the name opens the page, the + opens what's inside
                            <div className="menu-row">
                              <Link href={sec.href} className="menu-name" onClick={() => setMenu(false)}>
                                {sec.label}
                              </Link>
                              <button type="button" className="menu-toggle" aria-expanded={openKey === sec.key} aria-label={t("Show {0} menu", { 0: sec.label })} onClick={() => setOpenKey(openKey === sec.key ? null : sec.key)}>
                                <span className="menu-plus" aria-hidden="true">
                                  <Plus width={20} height={20} />
                                </span>
                              </button>
                            </div>
                          ) : (
                            <button type="button" className="menu-row" aria-expanded={openKey === sec.key} onClick={() => setOpenKey(openKey === sec.key ? null : sec.key)}>
                              <span>{sec.label}</span>
                              <span className="menu-plus" aria-hidden="true">
                                <Plus width={20} height={20} />
                              </span>
                            </button>
                          )}
                          <div className="menu-sub">
                            <div>
                              {sec.items.map((it) =>
                                it.heading ? (
                                  <p key={it.heading} className="menu-heading">{it.heading}</p>
                                ) : it.external ? (
                                  <a key={it.href} href={it.href} target="_blank" rel="noreferrer" className="menu-sub-link" tabIndex={openKey === sec.key ? 0 : -1}>
                                    {it.label}
                                  </a>
                                ) : (
                                  <Link key={it.href} href={it.href} onClick={() => setMenu(false)} className="menu-sub-link" tabIndex={openKey === sec.key ? 0 : -1}>
                                    {it.label}
                                  </Link>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <Link href={sec.href} className="menu-row" onClick={() => setMenu(false)}>
                          <span>{sec.label}</span>
                          <ArrowUpRight width={18} height={18} />
                        </Link>
                      )}
                    </div>
                  ))}
                </nav>
              </div>
              <div className="menu-foot">
                {wa && (
                  <a className="chip" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                    <WhatsApp width={16} height={16} /> {t("WhatsApp")}
                  </a>
                )}
                {site.contact?.phone && (
                  <a className="chip" href={`tel:${site.contact.phone}`}>
                    <Phone width={16} height={16} /> <bdi dir="ltr">{site.contact.phone}</bdi>
                  </a>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <CartDrawer />
      <SearchPanel open={searching} onClose={() => setSearching(false)} categories={categories} departments={departments} />
    </>
  );
}
