// The shop, category and brand pages. Each has two routes:
//   page.js         - no filters: ready-made, served from the edge at once
//   filter/page.js  - ?sort= ?q= ?page= ...: made for the request
// next.config.mjs picks the second one when the address has a filter.
import { notFound } from "next/navigation";
import { getCatalog, getProducts, unreachable } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { roomsOf } from "@/lib/menu";
import Crumbs from "@/components/Crumbs";
import ShopView from "@/components/ShopView";
import { CollectionHead, CategoryTiles, BrandTiles, PagedLinks, pageOf } from "@/components/Collections";

const PAGE_SIZE = 24;
const pageNo = (sp) => Math.max(1, parseInt(sp.page, 10) || 1);
const filtersOf = (sp) => ({ category: sp.category || "", department: sp.department || "", room: sp.room || "", brand: sp.brand || "", q: sp.q || "", sale: sp.sale === "1", new: sp.new === "1", featured: sp.featured === "1", inStock: sp.inStock === "1", sort: sp.sort || "" });

async function firstPage(initial, sp) {
  const first = await getProducts({ ...initial, limit: PAGE_SIZE, page: pageNo(sp) });
  if (first.error) unreachable("products");
  return first;
}
const shared = (data) => ({ categories: data.categories, departments: data.departments, rooms: roomsOf(data), brands: data.brands, pageSize: PAGE_SIZE });
const countOf = (t, n) => (n === 1 ? t("1 product") : t("{0} products", { 0: n }));

export async function shopMeta() {
  const data = await getCatalog();
  return { title: data.offline ? "Products" : makeT(data.site.language)("Products") };
}
export async function ShopPage({ sp = {} }) {
  const data = await getCatalog();
  if (data.offline) return null;
  const initial = filtersOf(sp);
  return <ShopView {...shared(data)} initial={{ ...initial, focus: sp.focus === "search" }} first={await firstPage(initial, sp)} />;
}

async function findCategory(id) {
  const data = await getCatalog();
  const category = data.offline ? null : data.categories.find((c) => c.id === id);
  return category ? { data, category } : null;
}
export async function categoryMeta(params) {
  const d = await findCategory((await params).id);
  return { title: d ? d.category.name : "Not found" };
}
export async function CategoryPage({ params, sp = {} }) {
  const { id } = await params;
  const d = await findCategory(id);
  if (!d) notFound();
  const { data, category } = d;
  const t = makeT(data.site.language);
  const initial = { ...filtersOf(sp), category: id };
  return (
    <ShopView
      {...shared(data)}
      initial={initial}
      first={await firstPage(initial, sp)}
      lock={{ type: "category", value: id, label: category.name }}
      basePath={`/categories/${id}`}
      head={<CollectionHead title={category.name} sub={countOf(t, category.count)} image={category.image} />}
    />
  );
}

async function findBrand(raw) {
  const data = await getCatalog();
  if (data.offline) return null;
  let name = raw;
  try {
    name = decodeURIComponent(raw);
  } catch {}
  const brand = data.brands.find((b) => b.name === name);
  return brand ? { data, brand } : null;
}
export async function brandMeta(params) {
  const d = await findBrand((await params).name);
  return { title: d ? d.brand.name : "Not found" };
}
export async function BrandPage({ params, sp = {} }) {
  const d = await findBrand((await params).name);
  if (!d) notFound();
  const { data, brand } = d;
  const t = makeT(data.site.language);
  const initial = { ...filtersOf(sp), brand: brand.name };
  return (
    <ShopView
      {...shared(data)}
      initial={initial}
      first={await firstPage(initial, sp)}
      lock={{ type: "brand", value: brand.name, label: brand.name }}
      basePath={`/brands/${encodeURIComponent(brand.name)}`}
      head={<CollectionHead title={brand.name} sub={countOf(t, brand.count)} image={brand.image} />}
    />
  );
}

// Every category / every brand (A to Z), 24 per page.
export async function categoriesMeta() {
  const data = await getCatalog();
  return { title: data.offline ? "Categories" : makeT(data.site.language)("All categories") };
}
export async function CategoriesPage({ sp = {} }) {
  const data = await getCatalog();
  if (data.offline) notFound();
  const t = makeT(data.site.language);
  const list = data.categories.map((c) => ({ ...c, href: `/categories/${c.id}` }));
  const pg = pageOf(list, pageNo(sp));
  return (
    <>
      <Crumbs items={[{ label: "Categories" }]} />
      <CollectionHead sub={list.length === 1 ? t("1 category") : t("{0} categories", { 0: list.length })} title={t("All categories")} />
      <section className="wrap" style={{ paddingBottom: 24 }}>
        <CategoryTiles items={pg.items} countLabel={(n) => countOf(t, n)} />
        <PagedLinks {...pg} total={list.length} base="/categories" />
      </section>
    </>
  );
}
export async function brandsMeta() {
  const data = await getCatalog();
  return { title: data.offline ? "Brands" : makeT(data.site.language)("All brands") };
}
export async function BrandsPage({ sp = {} }) {
  const data = await getCatalog();
  if (data.offline) notFound();
  const t = makeT(data.site.language);
  const list = [...data.brands].sort((a, b) => a.name.localeCompare(b.name));
  const pg = pageOf(list, pageNo(sp));
  return (
    <>
      <Crumbs items={[{ label: "Brands" }]} />
      <CollectionHead sub={list.length === 1 ? t("1 brand") : t("{0} brands", { 0: list.length })} title={t("All brands")} />
      <section className="wrap" style={{ paddingBottom: 24 }}>
        <BrandTiles items={pg.items} countLabel={(n) => countOf(t, n)} />
        <PagedLinks {...pg} total={list.length} base="/brands" />
      </section>
    </>
  );
}
