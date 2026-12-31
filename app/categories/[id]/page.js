import { notFound } from "next/navigation";
import { getCatalog, getProducts } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { roomsOf } from "@/lib/menu";
import ShopView from "@/components/ShopView";
import { CollectionHead } from "@/components/Collections";

const PAGE_SIZE = 24;

async function load(id) {
  const data = await getCatalog();
  if (data.offline) return null;
  const category = data.categories.find((c) => c.id === id);
  return category ? { data, category } : null;
}

export async function generateMetadata({ params }) {
  const d = await load((await params).id);
  return { title: d ? d.category.name : "Not found" };
}

// One category: its own page, its products a page at a time.
export default async function CategoryPage({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const d = await load(id);
  if (!d) notFound();
  const { data, category } = d;
  const t = makeT(data.site.language);
  const initial = { category: id, department: sp?.department || "", room: sp?.room || "", q: sp?.q || "", sale: sp?.sale === "1", sort: sp?.sort || "" };
  const first = await getProducts({ ...initial, brand: sp?.brand || "", limit: PAGE_SIZE, page: Math.max(1, parseInt(sp?.page, 10) || 1) });
  return (
    <ShopView
      categories={data.categories}
      departments={data.departments}
      rooms={roomsOf(data)}
      brands={data.brands}
      initial={{ ...initial, brand: sp?.brand || "" }}
      first={first}
      pageSize={PAGE_SIZE}
      lock={{ type: "category", value: id, label: category.name }}
      basePath={`/categories/${id}`}
      head={<CollectionHead title={category.name} sub={category.count === 1 ? t("1 product") : t("{0} products", { 0: category.count })} image={category.image} />}
    />
  );
}
