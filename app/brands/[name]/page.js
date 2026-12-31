import { notFound } from "next/navigation";
import { getCatalog, getProducts } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { roomsOf } from "@/lib/menu";
import ShopView from "@/components/ShopView";
import { CollectionHead } from "@/components/Collections";

const PAGE_SIZE = 24;

async function load(raw) {
  const data = await getCatalog();
  if (data.offline) return null;
  const name = decodeURIComponent(raw);
  const brand = data.brands.find((b) => b.name === name);
  return brand ? { data, brand } : null;
}

export async function generateMetadata({ params }) {
  const d = await load((await params).name);
  return { title: d ? d.brand.name : "Not found" };
}

// One brand: its own page, its products a page at a time.
export default async function BrandPage({ params, searchParams }) {
  const { name } = await params;
  const sp = await searchParams;
  const d = await load(name);
  if (!d) notFound();
  const { data, brand } = d;
  const t = makeT(data.site.language);
  const initial = { brand: brand.name, category: sp?.category || "", department: sp?.department || "", room: sp?.room || "", q: sp?.q || "", sale: sp?.sale === "1", sort: sp?.sort || "" };
  const first = await getProducts({ ...initial, limit: PAGE_SIZE, page: Math.max(1, parseInt(sp?.page, 10) || 1) });
  return (
    <ShopView
      categories={data.categories}
      departments={data.departments}
      rooms={roomsOf(data)}
      brands={data.brands}
      initial={initial}
      first={first}
      pageSize={PAGE_SIZE}
      lock={{ type: "brand", value: brand.name, label: brand.name }}
      basePath={`/brands/${encodeURIComponent(brand.name)}`}
      head={<CollectionHead title={brand.name} sub={brand.count === 1 ? t("1 product") : t("{0} products", { 0: brand.count })} image={brand.image} />}
    />
  );
}
