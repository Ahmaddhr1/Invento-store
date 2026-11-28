import { getCatalog } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import CheckoutView from "@/components/CheckoutView";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Checkout" : makeT(data.site.language)("Checkout"), robots: { index: false } };
}

export default async function CheckoutPage() {
  const data = await getCatalog();
  if (data.offline) return null;
  return <CheckoutView />;
}
