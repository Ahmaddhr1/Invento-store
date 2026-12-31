import { getCatalog, getProducts } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { roomsOf } from "@/lib/menu";
import ShopView from "@/components/ShopView";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Shop" : makeT(data.site.language)("Shop") };
}

const PAGE_SIZE = 24;

// The page asked for (?page=2) comes ready from the server (fast, and
// readable by search engines); changing filters or pages after that
// happens in the browser.
export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const data = await getCatalog();
  if (data.offline) return null;
  const initial = {
    category: sp?.category || "",
    department: sp?.department || "",
    room: sp?.room || "",
    brand: sp?.brand || "",
    q: sp?.q || "",
    sale: sp?.sale === "1",
    new: sp?.new === "1",
    featured: sp?.featured === "1",
    sort: sp?.sort || "",
    focus: sp?.focus === "search",
  };
  const first = await getProducts({ ...initial, focus: undefined, limit: PAGE_SIZE, page: Math.max(1, parseInt(sp?.page, 10) || 1) });
  return <ShopView categories={data.categories} departments={data.departments} rooms={roomsOf(data)} brands={data.brands} initial={initial} first={first} pageSize={PAGE_SIZE} />;
}
