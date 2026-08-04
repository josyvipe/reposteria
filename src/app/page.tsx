import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import CategoryCard from "@/components/CategoryCard";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/json-ld";
import { getCategories, getFeaturedProducts } from "@/lib/products";
import type { Product, Category } from "@/lib/types";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Llau Dí — Postres Artesanales en Vaso",
  description:
    "Capas de crema, natillas y copas heladas hechas con los mejores ingredientes. Delivery en Abancay y Tamburco por S/ 5.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [categories, featuredProducts] = await Promise.all([
    getCategories(),
    getFeaturedProducts(),
  ]);
  const cats = categories as Category[];
  const featured = featuredProducts as Product[];

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />

      <HeroSection featuredProduct={featured[0]} />

      <section
        id="categorias"
        aria-labelledby="categorias-title"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mb-10 text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Categorías
          </span>
          <h2
            id="categorias-title"
            className="mt-2 text-balance font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Explora Nuestros Postres
          </h2>
          <p className="mt-3 text-muted-foreground">
            Cada categoría está pensada para un momento especial
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {cats.map((cat, index) => (
            <CategoryCard key={cat.id} category={cat} priority={index < 5} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="destacados-title"
        className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8 lg:pb-28"
      >
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Destacados
            </span>
            <h2
              id="destacados-title"
              className="mt-2 text-balance font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Los Más Pedidos
            </h2>
          </div>
          <Link
            href="/productos"
            className="hidden items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80 sm:flex"
          >
            Ver todos <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 4} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/productos"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary"
          >
            Ver todos los productos <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
