import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/components/JsonLd";
import { getCategories, getFeaturedProducts } from "@/lib/products";
import type { Product, Category } from "@/lib/types";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Llau Dì — Postres Artesanales en Vaso",
  description:
    "Capas de crema, natillas y copas heladas hechas con los mejores ingredientes. Pide en línea y recibe en tu puerta en Lima, Perú.",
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

      <HeroSection />

      <section
        id="categorias"
        aria-labelledby="categorias-title"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Categorías
          </span>
          <h2
            id="categorias-title"
            className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground"
          >
            Explora Nuestros Postres
          </h2>
          <p className="mt-3 text-muted-foreground">
            Cada categoría está pensada para un momento especial
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cats.map((cat) => (
            <Link
              key={cat.id}
              href={`/productos?categoria=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label={`Ver productos de la categoría ${cat.name}`}
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                {cat.image_url ? (
                  <Image
                    src={cat.image_url}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                    <Star className="size-10 text-primary/30" aria-hidden="true" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="font-heading text-lg font-semibold text-white transition-colors group-hover:text-primary-foreground">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="mt-1 text-sm text-white/80 line-clamp-2">
                    {cat.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-1 text-xs font-medium text-white/60 group-hover:text-white transition-opacity">
                  Ver productos <ArrowRight className="size-3" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="destacados-title"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Destacados
            </span>
            <h2
              id="destacados-title"
              className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground"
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
