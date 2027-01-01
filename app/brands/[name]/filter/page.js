import { BrandPage, brandMeta } from "@/lib/shopPages";

// Same page with filters, search or ?page= in the address: made per visit
// (next.config.mjs sends those addresses here).
export const generateMetadata = ({ params }) => brandMeta(params);

export default async function Page({ params, searchParams }) {
  return <BrandPage params={params} sp={await searchParams} />;
}
