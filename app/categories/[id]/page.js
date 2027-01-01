import { getCatalog } from "@/lib/api";
import { CategoryPage, categoryMeta } from "@/lib/shopPages";

// The shop's categories are made ahead; a new one is made on its first visit.
export async function generateStaticParams() {
  const data = await getCatalog();
  return (data.categories || []).map((c) => ({ id: c.id }));
}
export const generateMetadata = ({ params }) => categoryMeta(params);

export default function Page({ params }) {
  return <CategoryPage params={params} />;
}
