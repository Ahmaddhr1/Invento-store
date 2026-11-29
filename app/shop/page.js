import { getCatalog, groupCards } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import ShopView from "@/components/ShopView";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Shop" : makeT(data.site.language)("Shop") };
}

export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const data = await getCatalog();
  if (data.offline) return null;
  return (
    <ShopView
      cards={groupCards(data.products)}
      categories={data.categories}
      departments={data.departments || []}
      brands={data.brands || []}
      initial={{ category: sp?.category || "", department: sp?.department || "", brand: sp?.brand || "", q: sp?.q || "", sale: sp?.sale === "1", focus: sp?.focus === "search" }}
    />
  );
}
