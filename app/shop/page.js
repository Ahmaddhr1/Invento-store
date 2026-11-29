import { getCatalog, getProducts } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import ShopView from "@/components/ShopView";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Shop" : makeT(data.site.language)("Shop") };
}

const PAGE_SIZE = 24;

// The first page comes ready from the server (fast, and readable by search
// engines); the rest load as the shopper scrolls or searches.
export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const data = await getCatalog();
  if (data.offline) return null;
  const initial = {
    category: sp?.category || "",
    department: sp?.department || "",
    brand: sp?.brand || "",
    q: sp?.q || "",
    sale: sp?.sale === "1",
    sort: sp?.sort || "",
    new: sp?.new === "1",
    featured: sp?.featured === "1",
    focus: sp?.focus === "search",
  };
  const first = await getProducts({ ...initial, focus: undefined, limit: PAGE_SIZE, page: 1 });
  return <ShopView categories={data.categories} departments={data.departments} brands={data.brands} initial={initial} first={first} pageSize={PAGE_SIZE} />;
}
