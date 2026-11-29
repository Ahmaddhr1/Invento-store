"use client";
// Sticky header (frosted once you scroll), desktop links with a sliding
// underline, and on phones a menu that slides in with its links arriving one
// after another. The cart icon bumps when something is added.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useCart, useSite } from "./Providers";
import { Bag, Close, Menu, Search, ArrowUpRight, WhatsApp, Phone, Plus } from "./Icons";
import CartDrawer from "./CartDrawer";
import SearchPanel from "./SearchPanel";
import { pic, SIZES } from "@/lib/img";

export default function Header({ categories = [], departments = [], brands = [] }) {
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
  }, [pathname]);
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

  // Clothing stores lead with their departments (Women / Men / Kids...),
  // others with their top categories.
  const deptHref = (d) => `/shop?department=${encodeURIComponent(d.name)}`;
  const top = departments.length > 1 ? departments.slice(0, 4).map((d) => ({ href: deptHref(d), label: d.name })) : categories.slice(0, 3).map((c) => ({ href: `/categories/${c.id}`, label: c.name }));
  const links = [
    { href: "/shop", label: t("Shop") },
    ...top,
    ...site.pages.filter((p) => p.showInFooter).slice(0, 1).map((p) => ({ href: `/pages/${p.slug}`, label: p.title })),
  ];
  const wa = site.contact?.whatsapp?.replace(/\D/g, "");
  // Phone menu: plain links, and sections that open with a + to show
  // what's inside (same size and style as the plain rows).
  const NAMES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", whatsapp: "WhatsApp", website: "Website", map: "Map" };
  const social = (site.links || []).filter((l) => l.url && l.type !== "page" && l.type !== "phone" && l.type !== "email");
  const pages = site.pages || [];
  const sections = [
    { key: "home", label: t("Home"), href: "/" },
    categories.length
      ? { key: "shop", label: t("Shop"), items: [{ href: "/shop", label: t("All products") }, ...categories.slice(0, 8).map((c) => ({ href: `/categories/${c.id}`, label: c.name })), ...(categories.length > 1 ? [{ href: "/categories", label: t("All categories") }] : [])] }
      : { key: "shop", label: t("Shop"), href: "/shop" },
    departments.length > 1 && { key: "departments", label: t("Departments"), items: departments.map((d) => ({ href: deptHref(d), label: d.name })) },
    brands.length > 1 && { key: "brands", label: t("Brands"), items: [...brands.slice(0, 8).map((b) => ({ href: `/brands/${encodeURIComponent(b.name)}`, label: b.name })), { href: "/brands", label: t("All brands") }] },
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
          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={pathname === l.href.split("?")[0] && l.href === "/shop" ? "page" : undefined}>
                {l.label}
              </Link>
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
      </header>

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
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="sheet-head">
                <span className="brand" style={{ fontSize: 21 }}>{site.name}</span>
                <button type="button" className="icon-btn" onClick={() => setMenu(false)} aria-label={t("Close")}>
                  <Close />
                </button>
              </div>
              <div className="sheet-body">
                <motion.nav className="menu-links" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } } }}>
                  {sections.map((sec) => (
                    <motion.div key={sec.key} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } } }}>
                      {sec.items ? (
                        <div className={`menu-group ${openKey === sec.key ? "open" : ""}`}>
                          <button type="button" className="menu-row" aria-expanded={openKey === sec.key} onClick={() => setOpenKey(openKey === sec.key ? null : sec.key)}>
                            <span>{sec.label}</span>
                            <span className="menu-plus" aria-hidden="true">
                              <Plus width={20} height={20} />
                            </span>
                          </button>
                          <div className="menu-sub">
                            <div>
                              {sec.items.map((it) =>
                                it.external ? (
                                  <a key={it.href} href={it.href} target="_blank" rel="noreferrer" className="menu-sub-link" tabIndex={openKey === sec.key ? 0 : -1}>
                                    {it.label}
                                  </a>
                                ) : (
                                  <Link key={it.href} href={it.href} className="menu-sub-link" tabIndex={openKey === sec.key ? 0 : -1}>
                                    {it.label}
                                  </Link>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <Link href={sec.href} className="menu-row">
                          <span>{sec.label}</span>
                          <ArrowUpRight width={18} height={18} />
                        </Link>
                      )}
                    </motion.div>
                  ))}
                </motion.nav>
              </div>
              <motion.div className="menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45 } }}>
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
              </motion.div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <CartDrawer />
      <SearchPanel open={searching} onClose={() => setSearching(false)} categories={categories} departments={departments} />
    </>
  );
}
