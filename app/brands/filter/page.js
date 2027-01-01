import { BrandsPage, brandsMeta } from "@/lib/shopPages";

// Same page with filters, search or ?page= in the address: made per visit
// (next.config.mjs sends those addresses here).
export const generateMetadata = () => brandsMeta();

export default async function Page({ searchParams }) {
  return <BrandsPage sp={await searchParams} />;
}
