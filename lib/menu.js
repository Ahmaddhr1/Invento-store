// The store's menu entries, from what the shop sells (see modules/store/menu.js
// in Invento): departments (Women / Men / Kids) for clothing, rooms
// (Bedroom / Living room) for furniture, categories (Phones / Laptops)
// for everyone else. Each entry gets its link and what opens under it.
const q = (o) => `/shop?${new URLSearchParams(Object.entries(o).filter(([, v]) => v))}`;

export function entryHref(e, extra = {}) {
  if (e.type === "link") return e.url; // the owner's own link
  if (e.type === "category") {
    const sp = new URLSearchParams(extra).toString();
    return `/categories/${e.id}${sp ? `?${sp}` : ""}`;
  }
  return q({ [e.type]: e.name, ...extra });
}

// The name to show: the owner's (Settings -> Website -> Menu), or the usual one.
export const labelOf = (e, t) => e.label || t(e.name);

// An Invento app that hasn't been updated yet sends no menu: its departments
// or categories become plain links.
export function menuOf({ menu, departments = [], categories = [] }) {
  const none = { categories: [], brands: [], models: [] };
  const list = menu ? menu : departments.length > 1 ? departments.map((d) => ({ ...none, ...d, type: "department" })) : categories.map((c) => ({ ...none, ...c, type: "category" }));
  return list.map((e) => ({ ...e, href: entryHref(e) }));
}

// The groups of links under one entry: [{ title, items: [{ href, label }] }].
export function groupsOf(e, t) {
  const groups = [];
  const link = (extra) => entryHref(e, extra);
  if (e.categories?.length) groups.push({ key: "categories", title: t("Categories"), items: e.categories.map((c) => ({ href: link({ category: c.id }), label: c.name })) });
  if (e.brands?.length > 1) groups.push({ key: "brands", title: t("Brands"), items: e.brands.map((b) => ({ href: link({ brand: b.name }), label: b.name })) });
  // a shop with categories only: the models themselves
  if (e.type === "category" && e.models?.length > 1) groups.push({ key: "models", title: t("Models"), items: e.models.map((m) => ({ href: `/p/${m.id}`, label: m.title })) });
  return groups;
}

export const roomsOf = (data) => (data.rooms || data.menu || []).filter((e) => e.type === "room").map((e) => ({ ...e, href: entryHref(e) }));
