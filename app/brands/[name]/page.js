import { BrandPage, brandMeta } from "@/lib/shopPages";

// Made on the first visit, then kept.
export const generateStaticParams = async () => [];
export const generateMetadata = ({ params }) => brandMeta(params);

export default function Page({ params }) {
  return <BrandPage params={params} />;
}
