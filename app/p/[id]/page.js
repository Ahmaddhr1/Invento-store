import { notFound } from "next/navigation";
import { getCatalog, getProductPage, getProducts } from "@/lib/api";
import ProductView from "@/components/ProductView";

// The newest products are made ahead; the others on their first visit.
export async function generateStaticParams() {
  const pages = await Promise.all([1, 2].map((page) => getProducts({ page, limit: 48, sort: "new" })));
  return [...new Set(pages.flatMap((p) => p.items.map((c) => c.product.id)))].map((id) => ({ id }));
}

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
