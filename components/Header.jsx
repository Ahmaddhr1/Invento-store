"use client";
// Sticky header (frosted once you scroll), desktop links with a sliding
// underline, and on phones a menu that slides in with its links arriving one
// after another. The cart icon bumps when something is added.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useCart, useSite } from "./Providers";
import { Bag, Close, Menu, Search, ArrowUpRight, WhatsApp, Phone } from "./Icons";
import CartDrawer from "./CartDrawer";

export default function Header({ categories = [] }) {
  const { site, t } = useSite();
  const { count, setOpen } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const bump = useAnimationControls();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);
  useEffect(() => {
    if (count) bump.start({ scale: [1, 1.25, 0.95, 1], transition: { duration: 0.5 } });
  }, [count, bump]);

  const topCats = categories.slice(0, 3);
  const links = [
    { href: "/shop", label: t("Shop") },
    ...topCats.map((c) => ({ href: `/shop?category=${c.id}`, label: c.name })),
    ...site.pages.filter((p) => p.showInFooter).slice(0, 1).map((p) => ({ href: `/pages/${p.slug}`, label: p.title })),
  ];
  const wa = site.contact?.whatsapp?.replace(/\D/g, "");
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
            {site.logo ? <img src={site.logo} alt="" /> : null}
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
            <Link href="/shop?focus=search" className="icon-btn" aria-label={t("Search")}>
              <Search />
            </Link>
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
                <motion.nav className="menu-links" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}>
                  {[{ href: "/", label: t("Home") }, ...links, ...categories.slice(3, 8).map((c) => ({ href: `/shop?category=${c.id}`, label: c.name }))].map((l) => (
                    <motion.div key={l.href} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } }}>
                      <Link href={l.href}>
                        <span>{l.label}</span>
                        <ArrowUpRight width={18} height={18} />
                      </Link>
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
    </>
  );
}
