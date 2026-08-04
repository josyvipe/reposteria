import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/products";
import { JsonLd } from "@/components/JsonLd";
import { productJsonLd, breadcrumbJsonLd } from "@/lib/json-ld";
import ProductDetail from "./ProductDetail";
import RelatedProductsCarousel from "@/components/RelatedProductsCarousel";

export const revalidate = 300;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const [products, { slugify }] = await Promise.all([
    getProducts(),
    import("@/lib/slug"),
  ]);
  return products.map((p) => ({ slug: slugify(p.name) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProductBySlug(slug);
  if (!result) {
    return {
      title: "Producto no encontrado",
      robots: { index: false, follow: false },
    };
  }
  const { product, category } = result;
  const description = product.description
    ? product.description.slice(0, 160)
    : `Compra ${product.name} en Llau Dì. Postres artesanales en vaso.`;

  return {
    title: `${product.name} — ${category?.name ?? "Postre Artesanal"}`,
    description,
    alternates: { canonical: `/productos/${slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} — Llau Dì`,
      description,
      url: `/productos/${slug}`,
      images: product.image_url
        ? [{ url: product.image_url, alt: product.name }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.image_url ? [product.image_url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const result = await getProductBySlug(slug);
  if (!result) notFound();

  const { product, category } = result;
  const products = await getProducts();
  const relatedProducts = products
    .filter((candidate) => candidate.id !== product.id)
    .sort((a, b) => {
      const aMatchesCategory = a.category_id === product.category_id ? 1 : 0;
      const bMatchesCategory = b.category_id === product.category_id ? 1 : 0;
      return bMatchesCategory - aMatchesCategory;
    })
    .slice(0, 8);

  return (
    <>
      <JsonLd data={productJsonLd(product, category)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", url: "/" },
          { name: "Productos", url: "/productos" },
          ...(category
            ? [{ name: category.name, url: `/productos?categoria=${category.slug}` }]
            : []),
          { name: product.name, url: `/productos/${slug}` },
        ])}
      />
      <ProductDetail product={product} />
      <RelatedProductsCarousel products={relatedProducts} />
    </>
  );
}
