import { notFound } from "next/navigation";
import { getCatalog, groupCards } from "@/lib/api";
import ProductView from "@/components/ProductView";

async function load(id) {
  const data = await getCatalog();
  if (data.offline) return null;
  const product = data.products.find((p) => p.id === id);
  if (!product) return null;
  const siblings = product.style ? data.products.filter((p) => p.style?.id === product.style.id) : [product];
  const cards = groupCards(data.products);
  const relatedIds = new Set(product.related || []);
  const own = product.style?.id || product.id;
  let related = cards.filter((c) => c.key !== own && c.variants.some((v) => relatedIds.has(v.id)));
  const label = related.length ? "Complete the look" : "You may also like";
  if (!related.length) related = cards.filter((c) => c.key !== own && product.category && c.product.category?.id === product.category.id);
  if (!related.length) related = cards.filter((c) => c.key !== own);
  return { product, siblings, related: related.slice(0, 4), relatedLabel: label };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const d = await load(id);
  if (!d) return { title: "Not found" };
  return {
    title: d.product.title,
    description: d.product.summary || d.product.description?.slice(0, 160) || undefined,
    openGraph: { images: d.product.images[0] ? [d.product.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const d = await load(id);
  if (!d) notFound();
  return <ProductView key={d.product.style?.id || d.product.id} {...d} />;
}
