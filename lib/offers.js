// Order offers set by the shop in Invento ("orders from $100: free
// delivery", "from $200: 10% off"). Same math as Invento's checkout
// (modules/store/offers.js there) - Invento has the final word on the total.

export function offerDiscount(offer, subtotal) {
  if (!offer || !(subtotal > 0)) return 0;
  const v = Number(offer.value) || 0;
  const d = offer.kind === "percent" ? (subtotal * v) / 100 : offer.kind === "amount" ? v : 0;
  return Math.round(Math.max(0, Math.min(d, subtotal)) * 100) / 100;
}

// { offer, discount, fee, total, next } for a cart subtotal.
export function applyOffers(offers, subtotal, deliveryFee = 0) {
  const list = (offers || []).filter(Boolean).slice().sort((a, b) => a.minTotal - b.minTotal);
  let best = null, bestSave = 0;
  for (const o of list) {
    if (subtotal < o.minTotal) continue;
    const save = offerDiscount(o, subtotal) + (o.freeDelivery ? deliveryFee : 0);
    if (save > bestSave || (save === bestSave && best && o.minTotal > best.minTotal)) { best = o; bestSave = save; }
  }
  const discount = offerDiscount(best, subtotal);
  const fee = best?.freeDelivery ? 0 : deliveryFee;
  const next = list.find((o) => o.minTotal > subtotal && (offerDiscount(o, o.minTotal) > discount || (o.freeDelivery && fee > 0))) || null;
  return { offer: best, discount, fee, total: subtotal - discount + fee, next };
}

// What an offer gives, in the shopper's language: "free delivery", "10% off"...
export function offerReward(o, t, fmt) {
  if (!o) return "";
  const parts = [];
  if (o.kind === "percent" && o.value > 0) parts.push(t("{0}% off", { 0: o.value }));
  if (o.kind === "amount" && o.value > 0) parts.push(t("{0} off", { 0: fmt(o.value) }));
  if (o.freeDelivery) parts.push(t("free delivery"));
  return parts.join(" + ");
}
