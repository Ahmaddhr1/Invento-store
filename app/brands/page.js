import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { CollectionHead, BrandTiles, PagedLinks, pageOf } from "@/components/Collections";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Brands" : makeT(data.site.language)("All brands") };
}

// Every brand, 24 per page, A to Z.
export default async function BrandsPage({ searchParams }) {
  const sp = await searchParams;
  const data = await getCatalog();
  if (data.offline) notFound();
  const t = makeT(data.site.language);
  const list = [...data.brands].sort((a, b) => a.name.localeCompare(b.name));
  const pg = pageOf(list, parseInt(sp?.page, 10));
  return (
    <>
      <CollectionHead eyebrow={list.length === 1 ? t("1 brand") : t("{0} brands", { 0: list.length })} title={t("All brands")} />
      <section className="wrap" style={{ paddingBottom: 24 }}>
        <BrandTiles items={pg.items} countLabel={(n) => (n === 1 ? t("1 product") : t("{0} products", { 0: n }))} />
        <PagedLinks {...pg} total={list.length} base="/brands" />
      </section>
    </>
  );
}
