import { CategoryPage, categoryMeta } from "@/lib/shopPages";

// Same page with filters, search or ?page= in the address: made per visit
// (next.config.mjs sends those addresses here).
export const generateMetadata = ({ params }) => categoryMeta(params);

export default async function Page({ params, searchParams }) {
  return <CategoryPage params={params} sp={await searchParams} />;
}
