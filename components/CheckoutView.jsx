"use client";
// Checkout: name, phone, address, a note. The order goes to the shop's
// Invento as a draft (with the shop's own prices); the shop calls to confirm.
// If the shop turned online orders off, the cart is sent on WhatsApp instead.
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCart, useSite } from "./Providers";
import { Bag, Check, Phone, WhatsApp } from "./Icons";
import { pic, SIZES } from "@/lib/img";

const PHONE = /^[+\d][\d\s()-]{5,29}$/;
const ease = [0.22, 1, 0.36, 1];

function waLink(number, text) {
  const n = String(number || "").replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}

export default function CheckoutView() {
  const { site, t, fmt } = useSite();
  const { items, subtotal, clear, ready } = useCart();
  const fee = Number(site.checkout?.deliveryFee || 0);
  const enabled = site.checkout?.enabled !== false;
  const contact = site.contact || {};
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "", website: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const cartText = [
    ...items.map((l) => `• ${l.quantity} × ${l.title}${l.options ? ` (${l.options})` : ""} - ${fmt(l.price * l.quantity)}`),
    `${t("Total")}: ${fmt(subtotal + fee)}`,
    form.name && `${t("Full name")}: ${form.name}`,
    form.phone && `${t("Phone")}: ${form.phone}`,
    form.address && `${t("Delivery address")}: ${form.address}`,
  ]
    .filter(Boolean)
    .join("\n");
  const wa = waLink(contact.whatsapp || contact.phone, cartText);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = t("Please enter your name.");
    if (!PHONE.test(form.phone.trim())) errs.phone = t("Please enter a phone number we can call.");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (!enabled) {
      if (wa) window.open(wa, "_blank", "noopener");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          website: form.website,
          customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), notes: form.notes.trim() },
          items: items.map((l) => ({ productId: l.id, quantity: l.quantity })),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      setDone({ number: body.order?.number, total: body.order?.total });
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(t(err.message));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const waDone = waLink(contact.whatsapp, `${t("Order")} #${done.number}`);
    return (
      <section className="center-page">
        <div className="wrap" style={{ display: "grid", gap: 18, justifyItems: "center" }}>
          <motion.div className="success-mark" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
            <motion.svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.25, ease }} />
            </motion.svg>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.7, ease }}>
            {t("Thank you!")}
          </motion.h1>
          <motion.p className="muted" style={{ margin: 0, maxWidth: 460, fontSize: 17 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            {t("Your order {0} is in. We'll call you to confirm it.", { 0: `#${done.number}` })}
          </motion.p>
          <motion.div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <Link href="/shop" className="btn btn-primary">{t("Back to the shop")}</Link>
            {waDone && (
              <a href={waDone} target="_blank" rel="noreferrer" className="btn btn-ghost">
                <WhatsApp width={18} height={18} /> {t("Chat on WhatsApp")}
              </a>
            )}
          </motion.div>
        </div>
      </section>
    );
  }

  if (ready && !items.length) {
    return (
      <section className="center-page">
        <div className="empty">
          <div className="empty-art"><Bag /></div>
          <h1 style={{ fontSize: 34 }}>{t("Your cart is empty")}</h1>
          <p className="muted" style={{ margin: 0 }}>{t("Find something you love - it'll wait for you here.")}</p>
          <Link href="/shop" className="btn btn-primary">{t("Continue shopping")}</Link>
        </div>
      </section>
    );
  }

  return (
    <div className="wrap checkout">
      <motion.form className="form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <h1 style={{ fontSize: "clamp(34px, 5vw, 52px)" }}>{t("Checkout")}</h1>
        <p className="eyebrow" style={{ marginTop: 8 }}>{t("Your details")}</p>
        <label className="label">
          {t("Full name")}
          <input className="input" value={form.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} />
          <AnimatePresence>{errors.name && <motion.span className="error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>{errors.name}</motion.span>}</AnimatePresence>
        </label>
        <label className="label">
          {t("Phone")}
          <input className="input" value={form.phone} onChange={set("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" aria-invalid={!!errors.phone} />
          <AnimatePresence>{errors.phone && <motion.span className="error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>{errors.phone}</motion.span>}</AnimatePresence>
        </label>
        <label className="label">
          {t("Delivery address")}
          <textarea className="textarea" value={form.address} onChange={set("address")} autoComplete="street-address" rows={2} />
        </label>
        <label className="label">
          {t("Notes (optional)")}
          <textarea className="textarea" value={form.notes} onChange={set("notes")} rows={2} />
        </label>
        <label className="hp" aria-hidden="true">
          Website
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
        </label>
        {site.checkout?.note && <p className="note" style={{ margin: 0 }}><Phone /> {site.checkout.note}</p>}
        <AnimatePresence>{error && <motion.p className="error" style={{ margin: 0 }} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.p>}</AnimatePresence>
        {enabled ? (
          <button type="submit" className="btn btn-primary btn-block" disabled={busy || !ready} style={{ height: 54 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={busy ? "busy" : "idle"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.22 }} style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
                {busy ? <><span className="spinner" /> {t("Placing order…")}</> : <><Check width={18} height={18} /> {t("Place order")} · {fmt(subtotal + fee)}</>}
              </motion.span>
            </AnimatePresence>
          </button>
        ) : (
          wa && (
            <button type="submit" className="btn btn-primary btn-block" style={{ height: 54 }}>
              <WhatsApp width={18} height={18} /> {t("Order on WhatsApp")}
            </button>
          )
        )}
      </motion.form>

      <motion.aside className="panel" style={{ alignSelf: "start", position: "sticky", top: 96 }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease }}>
        <h2 style={{ fontSize: 24, marginBottom: 6 }}>{t("Order summary")}</h2>
        {items.map((l) => (
          <div key={l.id} className="line">
            <div className="line-img" style={{ position: "relative" }}>
              {l.image ? <img {...pic(l.image, SIZES.thumb)} alt="" /> : null}
              <span className="qty-badge">{l.quantity}</span>
            </div>
            <div>
              <div className="line-top">
                <span>{l.title}</span>
                <span className="tnum">{fmt(l.price * l.quantity)}</span>
              </div>
              {l.options && <div className="line-meta">{l.options}</div>}
            </div>
          </div>
        ))}
        <div style={{ paddingTop: 12 }}>
          <div className="sum-row"><span>{t("Subtotal")}</span><span>{fmt(subtotal)}</span></div>
          <div className="sum-row muted"><span>{t("Delivery")}</span><span>{fee ? fmt(fee) : t("Free")}</span></div>
          <div className="sum-row total"><span>{t("Total")}</span><span>{fmt(subtotal + fee)}</span></div>
        </div>
      </motion.aside>
    </div>
  );
}
