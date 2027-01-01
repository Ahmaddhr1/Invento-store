import { CategoriesPage, categoriesMeta } from "@/lib/shopPages";

export const generateMetadata = () => categoriesMeta();

export default function Page() {
  return <CategoriesPage />;
}
