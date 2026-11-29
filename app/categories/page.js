import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { CollectionHead, CategoryTiles, PagedLinks, pageOf } from "@/components/Collections";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Categories" : makeT(data.site.language)("All categories") };
}

// Every category, 24 per page.
export default async function CategoriesPage({ searchParams }) {
  const sp = await searchParams;
  const data = await getCatalog();
  if (data.offline) notFound();
  const t = makeT(data.site.language);
  const list = data.categories.map((c) => ({ ...c, href: `/categories/${c.id}` }));
  const pg = pageOf(list, parseInt(sp?.page, 10));
  return (
    <>
      <CollectionHead eyebrow={list.length === 1 ? t("1 category") : t("{0} categories", { 0: list.length })} title={t("All categories")} />
      <section className="wrap" style={{ paddingBottom: 24 }}>
        <CategoryTiles items={pg.items} countLabel={(n) => (n === 1 ? t("1 product") : t("{0} products", { 0: n }))} />
        <PagedLinks {...pg} total={list.length} base="/categories" />
      </section>
    </>
  );
}
