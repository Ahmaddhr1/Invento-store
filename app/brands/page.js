import { BrandsPage, brandsMeta } from "@/lib/shopPages";

export const generateMetadata = () => brandsMeta();

export default function Page() {
  return <BrandsPage />;
}
