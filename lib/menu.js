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
  const none = { categories: [], brands: [] };
  const list = menu ? menu : departments.length > 1 ? departments.map((d) => ({ ...none, ...d, type: "department" })) : categories.map((c) => ({ ...none, ...c, type: "category" }));
  return list.map((e) => ({ ...e, href: entryHref(e) }));
}

// What goes on the bar: one entry per kind of list, never one per category.
//   clothing -> Gender (Women / Men / Kids), Categories
//   furniture -> Rooms (Bedroom / Living room), Categories
//   others -> Categories
// (Brands and Sale are added in Header.jsx.) The owner's own links stay links.
const GENDERS = ["women", "men", "kids", "baby", "unisex", "girls", "boys"];
const MAX_LISTED = 16;

export function groupedMenu(entries, categories, t) {
  const of = (type) => entries.filter((e) => e.type === type);
  const items = (list) => list.map((e) => ({ href: e.href, label: labelOf(e, t) }));
  const photo = (list) => list.find((e) => e.image)?.image || null;
  const departments = of("department");
  const rooms = of("room");
  const own = of("category");
  const cats = own.length ? own : categories.map((c) => ({ ...c, type: "category", href: entryHref({ ...c, type: "category" }) }));
  const gender = departments.every((d) => GENDERS.includes(String(d.name).toLowerCase()));
  return [
    departments.length > 0 && { key: "departments", label: gender ? t("Gender") : t("Departments"), items: items(departments), image: photo(departments) },
    rooms.length > 0 && { key: "rooms", label: t("Rooms"), items: items(rooms), image: photo(rooms) },
    cats.length > 0 && { key: "categories", label: t("Categories"), href: "/categories", items: items(cats.slice(0, MAX_LISTED)), image: photo(cats) },
    ...of("link").map((e) => ({ key: `link:${e.id}`, label: labelOf(e, t), href: e.href, items: [] })),
  ].filter(Boolean);
}

export const roomsOf = (data) => (data.rooms || data.menu || []).filter((e) => e.type === "room").map((e) => ({ ...e, href: entryHref(e) }));
