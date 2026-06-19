import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/products";
import { JsonLd, productJsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import ProductDetail from "./ProductDetail";

export const revalidate = 300;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getProducts();
  const { slugify } = await import("@/lib/slug");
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
    </>
  );
}
