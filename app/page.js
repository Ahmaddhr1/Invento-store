import { getCatalog, groupCards } from "@/lib/api";
import { makeT } from "@/lib/i18n";
import { Hero, Categories, ProductRow, Story } from "@/components/Sections";

// The homepage: the sections the shop turned on, in its order
// (Settings -> Website -> Homepage).
export default async function Home() {
  const data = await getCatalog();
  if (data.offline) return null;
  const { site, categories, products } = data;
  const t = makeT(site.language);
  const cards = groupCards(products);
  const main = products.find((p) => p.id === site.mainProductId) || null;
  const newest = [...cards].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const lists = {
    featured: cards.filter((c) => c.featured),
    new: newest.filter((c) => c.badges.includes("new")),
    sale: cards.filter((c) => c.onSale),
    all: newest,
  };
  const label = { categories: "Shop by category", featured: "Featured", new: "New arrivals", sale: "On sale", all: "All products" };

  return (
    <>
      {site.sections
        .filter((s) => s.visible)
        .map((s) => {
          const title = s.title || t(label[s.type] || "");
          switch (s.type) {
            case "hero":
              return <Hero key="hero" main={main} />;
            case "categories":
              return <Categories key="cats" title={title} categories={categories} />;
            case "story":
              return <Story key="story" />;
            case "all":
              return <ProductRow key="all" title={title} cards={lists.all.slice(0, 8)} href="/shop" />;
            default:
              return <ProductRow key={s.type} title={title} cards={(lists[s.type] || []).slice(0, 8)} href={s.type === "sale" ? "/shop?sale=1" : "/shop"} />;
          }
        })}
    </>
  );
}
