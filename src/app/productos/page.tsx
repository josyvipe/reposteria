import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Layers3, Sparkles, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getProducts, getCategories, getReviewAggregates } from "@/lib/products";
import ProductosFilters from "./ProductosFilters";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Todos los Postres Artesanales",
  description:
    "Explora nuestro catálogo completo de postres en vaso: cremas, natillas, copas heladas y creaciones exclusivas del chef. Filtra por categoría o busca por nombre.",
  alternates: { canonical: "/productos" },
  openGraph: {
    title: "Todos los Postres Artesanales — Llau Dì",
    description:
      "Catálogo completo de postres artesanales en vaso. Filtra por categoría o busca por nombre.",
    url: "/productos",
  },
};

export default async function ProductosPage() {
  const [products, categories, reviewAggregates] = await Promise.all([
    getProducts(),
    getCategories(),
    getReviewAggregates(),
  ]);
  const previewProducts = products.filter((product) => product.image_url).slice(0, 3);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <header className="relative mb-8 overflow-hidden rounded-[2rem] border border-primary/15 bg-card px-6 py-8 shadow-[0_24px_80px_-48px_color-mix(in_oklch,var(--primary)_65%,transparent)] sm:px-10 sm:py-10 lg:min-h-[22rem] lg:px-12">
        <div className="pointer-events-none absolute -left-24 -top-28 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-accent/15 blur-3xl" />

        <div className="relative grid items-center gap-9 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-[0.68rem] uppercase tracking-[0.18em]">
              <Sparkles data-icon="inline-start" aria-hidden="true" />
              Catálogo artesanal
            </Badge>
            <h1 className="mt-5 text-balance font-heading text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Un postre para cada antojo.
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
              Explora sabores preparados con dedicación, elige tu favorito y recíbelo en Abancay o Tamburco.
            </p>

            <div className="mt-7 flex flex-wrap gap-3 text-sm">
              <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3.5 py-2 backdrop-blur-sm">
                <Layers3 className="size-4 text-primary" aria-hidden="true" />
                <span><strong className="font-semibold text-foreground">{products.length}</strong> productos</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3.5 py-2 backdrop-blur-sm">
                <Sparkles className="size-4 text-primary" aria-hidden="true" />
                <span><strong className="font-semibold text-foreground">{categories.length}</strong> categorías</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3.5 py-2 backdrop-blur-sm">
                <Truck className="size-4 text-primary" aria-hidden="true" />
                <span>Delivery por <strong className="font-semibold text-foreground">S/ 5</strong></span>
              </div>
            </div>
          </div>

          {previewProducts.length > 0 && (
            <div className="relative hidden h-64 lg:block" aria-hidden="true">
              {previewProducts.map((product, index) => (
                <div
                  key={product.id}
                  className={[
                    "absolute overflow-hidden rounded-[1.6rem] border-4 border-card bg-muted shadow-2xl",
                    index === 0 && "left-4 top-5 z-20 h-52 w-48 -rotate-6",
                    index === 1 && "left-40 top-0 z-10 h-56 w-52 rotate-3",
                    index === 2 && "bottom-0 right-0 z-30 h-44 w-40 rotate-6",
                  ].filter(Boolean).join(" ")}
                >
                  <Image
                    src={product.image_url!}
                    alt=""
                    fill
                    priority={index === 0}
                    className="object-cover"
                    sizes="220px"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-4 pb-3 pt-10 text-sm font-medium text-white">
                    {product.name}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      <Suspense
        fallback={
          <div className="rounded-3xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-sm">
            Preparando el catálogo…
          </div>
        }
      >
        <ProductosFilters
          products={products}
          categories={categories}
          reviewAggregates={reviewAggregates}
        />
      </Suspense>
    </main>
  );
}
