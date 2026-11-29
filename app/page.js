import { getCatalog, groupCards } from "@/lib/api";
import { layoutOf, makeT } from "@/lib/i18n";
import { Hero, Categories, ProductRow, Story, Brands } from "@/components/Sections";
import { HeroLookbook, HeroShowroom, LookbookCategories, Rooms } from "@/components/Editions";

// The homepage: the sections the shop turned on, in its order
// (Settings -> Website -> Homepage).
export default async function Home() {
  const data = await getCatalog();
  if (data.offline) return null;
  const { site, categories, products } = data;
  // Departments (Women / Men / Kids...) and brands open the shop filtered.
  const departments = (data.departments || []).map((d) => ({ ...d, href: `/shop?department=${encodeURIComponent(d.name)}` }));
  const brands = data.brands || [];
  const showsDepartments = departments.length > 1 && site.sections.some((s) => s.type === "departments" && s.visible);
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
  const layout = layoutOf(site);
  // photos for the lookbook collage: the hero, then featured products, the story
  const collage = [...new Set([site.hero?.image, main?.images?.[0], ...lists.featured.map((c) => c.product.images[0]), site.story?.image, ...cards.map((c) => c.product.images[0])].filter(Boolean))].slice(0, 3);
  const label = { departments: "Shop by department", brands: "Shop by brand", categories: "Shop by category", featured: "Featured", new: "New arrivals", sale: "On sale", all: "All products" };

  return (
    <>
      {site.sections
        .filter((s) => s.visible)
        .map((s) => {
          const title = s.title || t(label[s.type] || "");
          switch (s.type) {
            case "hero":
              if (layout === "furniture") return <HeroShowroom key="hero" main={main} />;
              if (layout === "clothing") return <HeroLookbook key="hero" main={main} images={collage} />;
              return <Hero key="hero" main={main} />;
            case "departments":
              return <LookbookCategories key="depts" title={title} categories={departments} />;
            case "brands":
              return <Brands key="brands" title={title} brands={brands} />;
            case "categories":
              if (layout === "furniture") return <Rooms key="cats" title={s.title || t("The collection")} categories={categories} />;
              // the big editorial grid goes to departments when they're shown
              if (layout === "clothing" && !showsDepartments) return <LookbookCategories key="cats" title={title} categories={categories} />;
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
