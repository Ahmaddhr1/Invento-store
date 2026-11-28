"use client";
// Shared client state: the site settings + words (language), the cart (kept
// in this browser), the cart drawer, and the little "added" toast.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { layoutOf, makeT, money } from "@/lib/i18n";
import { Check } from "./Icons";

const SiteCtx = createContext(null);
const CartCtx = createContext(null);
const CART_KEY = "invento-store-cart";

export function useSite() {
  return useContext(SiteCtx);
}
export function useCart() {
  return useContext(CartCtx);
}

export default function Providers({ site, children }) {
  const lang = site?.language || "en";
  const t = useMemo(() => makeT(lang), [lang]);
  const fmt = useCallback((n) => money(n, lang), [lang]);
  const motionLevel = site?.motion || "full";
  const layout = layoutOf(site);

  // cart: [{ id, name, title, options, price, image, quantity, max }]
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (Array.isArray(saved)) setItems(saved);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const add = useCallback((product, quantity = 1, { silent = false } = {}) => {
    setItems((list) => {
      const max = product.madeToOrder ? 99 : product.stockLeft ?? 99;
      const line = list.find((l) => l.id === product.id);
      if (line) return list.map((l) => (l === line ? { ...l, quantity: Math.min(max, l.quantity + quantity) } : l));
      return [
        ...list,
        {
          id: product.id,
          name: product.name,
          title: product.title,
          options: (product.style?.options || []).map((o) => o.value).join(" / "),
          price: product.price,
          compareAt: product.compareAt,
          image: product.images?.[0] || null,
          quantity: Math.min(max, quantity),
          max,
        },
      ];
    });
    if (!silent) setToast({ title: product.title, image: product.images?.[0] || null, key: Date.now() });
  }, []);
  const setQty = useCallback((id, q) => setItems((list) => list.flatMap((l) => (l.id !== id ? [l] : q <= 0 ? [] : [{ ...l, quantity: Math.min(l.max || 99, q) }]))), []);
  const clear = useCallback(() => setItems([]), []);
  const count = items.reduce((n, l) => n + l.quantity, 0);
  const subtotal = items.reduce((n, l) => n + l.quantity * l.price, 0);

  const siteValue = useMemo(() => ({ site, lang, t, fmt, motionLevel, layout }), [site, lang, t, fmt, motionLevel, layout]);
  const cartValue = useMemo(() => ({ items, add, setQty, clear, count, subtotal, open, setOpen, ready }), [items, add, setQty, clear, count, subtotal, open, ready]);

  return (
    <SiteCtx.Provider value={siteValue}>
      <CartCtx.Provider value={cartValue}>
        <MotionConfig reducedMotion={motionLevel === "off" ? "always" : "user"} transition={{ duration: motionLevel === "subtle" ? 0.35 : 0.7, ease: [0.22, 1, 0.36, 1] }}>
          {children}
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.key}
                className="toast"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                role="status"
              >
                {toast.image ? <img src={toast.image} alt="" /> : <span className="empty-art" style={{ width: 36, height: 36 }}><Check /></span>}
                <span>
                  <strong>{toast.title}</strong> · {t("Added")}
                </span>
                <button type="button" className="chip" style={{ height: 32, background: "transparent", color: "inherit", borderColor: "rgba(255,255,255,.25)" }} onClick={() => setOpen(true)}>
                  {t("Your cart")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </MotionConfig>
      </CartCtx.Provider>
    </SiteCtx.Provider>
  );
}
