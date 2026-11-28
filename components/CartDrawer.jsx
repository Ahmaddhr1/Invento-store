"use client";
// The cart: slides in from the side; lines can be changed or removed
// (removed lines collapse away smoothly).
import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCart, useSite } from "./Providers";
import { Bag, Close, Minus, Plus } from "./Icons";
import { pic, SIZES } from "@/lib/img";

export default function CartDrawer() {
  const { site, t, fmt } = useSite();
  const { items, setQty, subtotal, open, setOpen, count } = useCart();
  const fee = Number(site.checkout?.deliveryFee || 0);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
          <motion.aside
            className="sheet sheet-end"
            role="dialog"
            aria-modal="true"
            aria-label={t("Your cart")}
            initial={{ x: rtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: rtl ? "-100%" : "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="sheet-head">
              <h2 style={{ fontSize: 26 }}>
                {t("Your cart")} {count > 0 && <span className="muted" style={{ fontSize: 16 }}>· {t("{0} items", { 0: count })}</span>}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={t("Close")}>
                <Close />
              </button>
            </div>
            <div className="sheet-body">
              {!items.length ? (
                <div className="empty">
                  <div className="empty-art">
                    <Bag />
                  </div>
                  <h3 style={{ fontSize: 24 }}>{t("Your cart is empty")}</h3>
                  <p className="muted" style={{ margin: 0 }}>{t("Find something you love - it'll wait for you here.")}</p>
                  <Link href="/shop" className="btn btn-primary" onClick={() => setOpen(false)}>
                    {t("Continue shopping")}
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((l) => (
                    <motion.div key={l.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4 }}>
                      <div className="line">
                        <div className="line-img">{l.image ? <img {...pic(l.image, SIZES.thumb)} alt="" /> : null}</div>
                        <div>
                          <div className="line-top">
                            <span>{l.title}</span>
                            <span className="tnum">{fmt(l.price * l.quantity)}</span>
                          </div>
                          {l.options && <div className="line-meta">{l.options}</div>}
                          <div className="line-bottom">
                            <div className="mini-qty">
                              <button type="button" onClick={() => setQty(l.id, l.quantity - 1)} aria-label={t("Decrease")}>
                                <Minus width={14} height={14} />
                              </button>
                              <span>{l.quantity}</span>
                              <button type="button" onClick={() => setQty(l.id, l.quantity + 1)} disabled={l.quantity >= (l.max || 99)} aria-label={t("Increase")}>
                                <Plus width={14} height={14} />
                              </button>
                            </div>
                            <button type="button" className="link muted" style={{ fontSize: 13 }} onClick={() => setQty(l.id, 0)}>
                              {t("Remove")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
            {items.length > 0 && (
              <div className="drawer-foot">
                <div>
                  <div className="sum-row">
                    <span>{t("Subtotal")}</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                  <div className="sum-row muted">
                    <span>{t("Delivery")}</span>
                    <span>{fee ? fmt(fee) : t("Free")}</span>
                  </div>
                  <div className="sum-row total">
                    <span>{t("Total")}</span>
                    <span>{fmt(subtotal + fee)}</span>
                  </div>
                </div>
                <Link href="/checkout" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
                  {t("Checkout")}
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
