import { ShopPage, shopMeta } from "@/lib/shopPages";

export const generateMetadata = () => shopMeta();

export default function Page() {
  return <ShopPage />;
}
