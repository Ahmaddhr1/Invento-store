import { ShopPage, shopMeta } from "@/lib/shopPages";

// Same page with filters, search or ?page= in the address: made per visit
// (next.config.mjs sends those addresses here).
export const generateMetadata = () => shopMeta();

export default async function Page({ searchParams }) {
  return <ShopPage sp={await searchParams} />;
}
