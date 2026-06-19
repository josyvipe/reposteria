import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts, getCategories } from "@/lib/products";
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
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8">
        <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Nuestro Catálogo
        </span>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Todos los Productos
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {products.length} postres artesanales en vaso, hechos con los mejores ingredientes.
          Usa el buscador o filtra por categoría para encontrar tu favorito.
        </p>
      </header>

      <Suspense fallback={null}>
        <ProductosFilters products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
