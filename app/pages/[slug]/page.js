import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/api";
import Crumbs from "@/components/Crumbs";

async function load(slug) {
  const data = await getCatalog();
  if (data.offline) return null;
  return (data.site.pages || []).find((p) => p.slug === slug) || null;
}

export const generateStaticParams = async () => [];

export async function generateMetadata({ params }) {
  const page = await load((await params).slug);
  return { title: page?.title || "Not found" };
}

// A page the shop wrote in Settings -> Website -> Pages (returns, about...).
export default async function InfoPage({ params }) {
  const page = await load((await params).slug);
  if (!page) notFound();
  const paras = String(page.body || "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  return (
    <>
      <Crumbs items={[{ label: page.title }]} />
      <section className="section">
        <div className="wrap">
          <div>
            <h1 style={{ marginBottom: 28 }}>{page.title}</h1>
          </div>
          <div className="prose">
            {paras.map((p, i) => (
              <p key={i} style={{ whiteSpace: "pre-line" }}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
