import { getCatalog } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import Crumbs from "@/components/Crumbs";
import CheckoutView from "@/components/CheckoutView";

export async function generateMetadata() {
  const data = await getCatalog();
  return { title: data.offline ? "Checkout" : makeT(data.site.language)("Checkout"), robots: { index: false } };
}

export default async function CheckoutPage() {
  const data = await getCatalog();
  if (data.offline) return null;
  return (
    <>
      <Crumbs items={[{ label: "Products", href: "/shop" }, { label: "Checkout" }]} />
      <CheckoutView />
    </>
  );
}
