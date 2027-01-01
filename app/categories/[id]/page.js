import { CategoryPage, categoryMeta } from "@/lib/shopPages";

// Made on the first visit, then kept.
export const generateStaticParams = async () => [];
export const generateMetadata = ({ params }) => categoryMeta(params);

export default function Page({ params }) {
  return <CategoryPage params={params} />;
}
