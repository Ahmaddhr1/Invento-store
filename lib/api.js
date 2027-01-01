// The store has no database of its own: everything comes from the shop's
// Invento app (INVENTO_URL), which owns the products, prices, stock and
// orders.
//   getCatalog()        - the frame: settings, categories / departments /
//                         brands, the homepage rows (cached 60 s)
//   getProducts(query)  - one page of the shop: filters + search (cached 60 s)
//   getProductPage(id)  - one product with its sizes/colors and related items
//   sendOrder(payload)  - checkout
import "server-only";

// Pages are kept ready on the edge and refreshed in the background. If Invento
// can't be reached during a refresh, throwing keeps the last good page instead
// of saving an empty one. (Not while building: a build must not depend on it.)
const building = process.env.NEXT_PHASE === "phase-production-build";
export function unreachable(what) {
  if (!building) throw new Error(`Invento can't be reached (${what})`);
}

export const INVENTO_URL = (process.env.INVENTO_URL || "https://mdft.vercel.app").replace(/\/+$/, "");

function headers() {
  const h = { accept: "application/json" };
  if (process.env.STORE_KEY) h["x-store-key"] = process.env.STORE_KEY;
  return h;
}

// An app that doesn't answer counts as unreachable instead of holding the page.
const cached = () => ({ next: { revalidate: 60, tags: ["catalog"] }, signal: AbortSignal.timeout(12000) });

// { site, categories, departments, brands, main, home } - or
// { offline: true } when the store isn't published yet (or the app can't be
// reached).
export async function getCatalog() {
  const data = await readCatalog();
  if (data.reason === "error") unreachable("catalog");
  return data;
}

async function readCatalog() {
  try {
    const res = await fetch(`${INVENTO_URL}/api/public/store`, { headers: headers(), ...cached() });
    if (res.status === 404) return { offline: true, reason: "unpublished" };
    if (!res.ok) return { offline: true, reason: "error" };
    const data = await res.json();
    return { departments: [], brands: [], home: { featured: [], new: [], sale: [], all: [] }, ...data, offline: false };
  } catch {
    return { offline: true, reason: "error" };
  }
}

// Only the filters the shop knows about are passed on.
const SHOP_PARAMS = ["q", "category", "department", "room", "brand", "sale", "inStock", "sort", "page", "limit", "featured", "new"];
export function shopQuery(input = {}) {
  const sp = new URLSearchParams();
  for (const k of SHOP_PARAMS) {
    const v = input[k];
    if (v !== undefined && v !== null && v !== "" && v !== false) sp.set(k, String(v === true ? 1 : v).slice(0, 120));
  }
  return sp;
}

const EMPTY_PAGE = { items: [], total: 0, page: 1, pages: 1, categoryIds: [], matches: { categories: [], departments: [], brands: [] } };

export async function getProducts(query = {}) {
  try {
    const res = await fetch(`${INVENTO_URL}/api/public/store/products?${shopQuery(query)}`, { headers: headers(), ...cached() });
    if (!res.ok) return { ...EMPTY_PAGE, error: res.status };
    return { ...EMPTY_PAGE, ...(await res.json()) };
  } catch {
    return { ...EMPTY_PAGE, error: "offline" };
  }
}

// null when the product doesn't exist or is hidden.
export async function getProductPage(id) {
  if (!/^[a-f0-9]{24}$/i.test(String(id))) return null;
  let res = null;
  try {
    res = await fetch(`${INVENTO_URL}/api/public/store/products/${id}`, { headers: headers(), ...cached() });
    if (res.ok) return await res.json();
  } catch {}
  if (!res || res.status >= 500) unreachable("product");
  return null;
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
