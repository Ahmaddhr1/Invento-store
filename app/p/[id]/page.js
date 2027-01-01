import { notFound } from "next/navigation";
import { getCatalog, getProductPage } from "@/lib/api";
import ProductView from "@/components/ProductView";

// Made on the first visit, then kept: a deploy never waits for (or fails on) products.
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }) {
  const { id } = await params;
  const d = await getProductPage(id);
  if (!d) return { title: "Not found" };
  return {
    title: d.product.title,
    description: d.product.summary || d.product.description?.slice(0, 160) || undefined,
    openGraph: { images: d.product.images[0] ? [d.product.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const [catalog, d] = await Promise.all([getCatalog(), getProductPage(id)]);
  if (catalog.offline || !d) notFound();
  return <ProductView key={d.product.style?.id || d.product.id} {...d} />;
}
