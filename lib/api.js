// The store has no database of its own: everything comes from the shop's
// Invento app (INVENTO_URL), which owns the products, prices, stock and
// orders. Catalog reads are cached for 60 seconds; orders go straight through.
import "server-only";

export const INVENTO_URL = (process.env.INVENTO_URL || "https://mdft.vercel.app").replace(/\/+$/, "");

function headers() {
  const h = { accept: "application/json" };
  if (process.env.STORE_KEY) h["x-store-key"] = process.env.STORE_KEY;
  return h;
}

// { site, categories, products } - or { offline: true } when the store
// isn't published yet (or the app can't be reached).
export async function getCatalog() {
  try {
    const res = await fetch(`${INVENTO_URL}/api/public/store`, { headers: headers(), next: { revalidate: 60, tags: ["catalog"] } });
    if (res.status === 404) return { offline: true, reason: "unpublished" };
    if (!res.ok) return { offline: true, reason: "error" };
    const data = await res.json();
    return { ...data, offline: false };
  } catch {
    return { offline: true, reason: "error" };
  }
}

export async function sendOrder(payload) {
  const res = await fetch(`${INVENTO_URL}/api/public/store/orders`, {
    method: "POST",
    headers: { ...headers(), "content-type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

// One card per style (all sizes/colors together), one per plain product.
export function groupCards(products) {
  const cards = [];
  const byStyle = new Map();
  for (const p of products) {
    if (!p.style) {
      cards.push({ key: p.id, kind: "product", product: p, variants: [p] });
      continue;
    }
    let card = byStyle.get(p.style.id);
    if (!card) {
      card = { key: p.style.id, kind: "style", product: p, variants: [] };
      byStyle.set(p.style.id, card);
      cards.push(card);
    }
    card.variants.push(p);
  }
  for (const c of cards) {
    // Lead with a variant that's in stock and has a photo.
    c.product = c.variants.find((v) => v.inStock && v.images.length) || c.variants.find((v) => v.images.length) || c.variants[0];
    c.minPrice = Math.min(...c.variants.map((v) => v.price));
    c.maxPrice = Math.max(...c.variants.map((v) => v.price));
    c.inStock = c.variants.some((v) => v.inStock);
    c.onSale = c.variants.some((v) => v.onSale);
    c.badges = [...new Set(c.variants.flatMap((v) => v.badges))].filter((b) => (b === "soldOut" ? !c.inStock : true));
    c.swatches = swatchesOf(c.variants);
    c.featured = c.variants.some((v) => v.featured);
    c.createdAt = c.variants.reduce((a, v) => (v.createdAt > a ? v.createdAt : a), c.product.createdAt);
  }
  return cards;
}

// Distinct colors/fabrics of a style, for the little dots on a card.
export function swatchesOf(variants) {
  const seen = new Map();
  for (const v of variants) for (const o of v.style?.options || []) if (o.hex && !seen.has(o.value)) seen.set(o.value, { value: o.value, hex: o.hex, image: v.images[0] || null });
  return [...seen.values()];
}
