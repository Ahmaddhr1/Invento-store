import { getCatalog } from "@/lib/api";
import { layoutOf, makeT } from "@/lib/i18n";
import { Hero, Categories, ProductRow, Story, Brands } from "@/components/Sections";
import { HeroLookbook, HeroShowroom, Mosaic } from "@/components/Editions";
import { roomsOf } from "@/lib/menu";

// The homepage: the sections the shop turned on, in its order
// (Settings -> Website -> Homepage).
export default async function Home() {
  const data = await getCatalog();
  if (data.offline) return null;
  const { site, categories, home } = data;
  // Departments (Women / Men / Kids...) and brands open the shop filtered.
  const departments = (data.departments || []).map((d) => ({ ...d, href: `/shop?department=${encodeURIComponent(d.name)}` }));
  const rooms = roomsOf(data);
  const brands = data.brands || [];
  const showsDepartments = departments.length > 1 && site.sections.some((s) => s.type === "departments" && s.visible);
  const t = makeT(site.language);
  const main = data.main || null;
  // the homepage rows come ready from Invento (8 each)
  const lists = home;
  const layout = layoutOf(site);
  // photos for the lookbook collage: the hero, then featured products, the story
  const collage = [...new Set([site.hero?.image, main?.images?.[0], ...lists.featured.map((c) => c.product.images[0]), site.story?.image, ...lists.all.map((c) => c.product.images[0])].filter(Boolean))].slice(0, 3);
  const label = { departments: "Shop by department", brands: "Shop by brand", categories: "Shop by category", featured: "Featured", new: "New arrivals", sale: "On sale", all: "Products" };

  return (
    <>
      {site.sections
        .filter((s) => s.visible)
        .map((s) => {
          // "All products" is the title Invento saves by default
          const own = s.title === "All products" ? "" : s.title;
          const title = t(own || label[s.type] || "");
          switch (s.type) {
            case "hero":
              if (layout === "furniture") return <HeroShowroom key="hero" main={main} />;
              if (layout === "clothing") return <HeroLookbook key="hero" main={main} images={collage} />;
              return <Hero key="hero" main={main} />;
            case "departments":
              return <Mosaic key="depts" title={title} items={departments} href="/shop" />;
            case "brands":
              return <Brands key="brands" title={title} brands={brands} />;
            case "categories":
              // a furniture shop that filled in rooms shows its rooms here
              if (layout === "furniture" && rooms.length > 1) return <Mosaic key="cats" title={s.title && s.title !== "Shop by category" ? s.title : t("Shop by room")} items={rooms} href="/shop" />;
              if (layout === "furniture") return <Mosaic key="cats" title={title} items={categories} />;
              // the big editorial grid goes to departments when they're shown
              if (layout === "clothing" && !showsDepartments) return <Mosaic key="cats" title={title} items={categories} />;
              return <Categories key="cats" title={title} categories={categories} />;
            case "story":
              return <Story key="story" />;
            case "all":
              return <ProductRow key="all" title={title} cards={lists.all} rows={2} href="/shop" />;
            default:
              return <ProductRow key={s.type} title={title} cards={lists[s.type] || []} href={s.type === "sale" ? "/shop?sale=1" : s.type === "new" ? "/shop?new=1" : s.type === "featured" ? "/shop?featured=1" : "/shop"} />;
          }
        })}
    </>
  );
}
