"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductCard from "@/components/ProductCard";
import type { Product, Category, ReviewAggregate } from "@/lib/types";

interface ProductosFiltersProps {
  products: Product[];
  categories: Category[];
  reviewAggregates?: Map<string, ReviewAggregate>;
}

export default function ProductosFilters({ products, categories, reviewAggregates }: ProductosFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedQuery = searchParams.get("q") ?? "";
  const [searchQuery, setSearchQuery] = useState(requestedQuery);

  // Mantiene el texto del buscador sincronizado cuando cambia la URL (p. ej. desde la navbar).
  const [seenQuery, setSeenQuery] = useState(requestedQuery);
  if (requestedQuery !== seenQuery) {
    setSeenQuery(requestedQuery);
    setSearchQuery(requestedQuery);
  }

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.slug, category.id])),
    [categories]
  );
  const requestedCategory = searchParams.get("categoria") ?? "";
  const selectedCategory = categoryMap.has(requestedCategory) ? requestedCategory : "";

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const category of categories) {
      counts.set(
        category.slug,
        products.filter((product) => product.category_id === category.id).length
      );
    }
    return counts;
  }, [categories, products]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("es");
    const categoryId = selectedCategory ? categoryMap.get(selectedCategory) : undefined;

    return products.filter((product) => {
      const matchesCategory = !selectedCategory || product.category_id === categoryId;
      const matchesSearch =
        !query ||
        product.name.toLocaleLowerCase("es").includes(query) ||
        (product.description?.toLocaleLowerCase("es").includes(query) ?? false);

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery, categoryMap]);

  const selectedCategoryName = categories.find(
    (category) => category.slug === selectedCategory
  )?.name;
  const hasFilters = searchQuery.trim().length > 0 || selectedCategory.length > 0;

  function chooseCategory(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) params.set("categoria", slug);
    else params.delete("categoria");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function clearFilters() {
    setSearchQuery("");
    chooseCategory("");
  }

  return (
    <section aria-label="Catálogo de productos">
      <div className="mb-7 rounded-3xl border border-border/60 bg-card/90 p-4 shadow-[0_18px_50px_-36px_color-mix(in_oklch,var(--foreground)_45%,transparent)] backdrop-blur sm:p-5 lg:sticky lg:top-20 lg:z-30">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative lg:w-[22rem] lg:shrink-0">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              inputMode="search"
              placeholder="¿Qué se te antoja hoy?"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-12 rounded-2xl border-border/70 bg-background pl-11 pr-11 shadow-none"
              aria-label="Buscar postres"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2 px-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              Filtrar por categoría
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <Button
                type="button"
                size="sm"
                variant={!selectedCategory ? "default" : "outline"}
                className="shrink-0 rounded-full px-4"
                aria-pressed={!selectedCategory}
                onClick={() => chooseCategory("")}
              >
                Todos
                <span className="rounded-full bg-current/10 px-1.5 text-[0.68rem] tabular-nums">
                  {products.length}
                </span>
              </Button>
              {categories.map((category) => {
                const isSelected = selectedCategory === category.slug;
                return (
                  <Button
                    key={category.id}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    className="shrink-0 rounded-full px-4"
                    aria-pressed={isSelected}
                    onClick={() => chooseCategory(category.slug)}
                  >
                    {category.name}
                    <span className="rounded-full bg-current/10 px-1.5 text-[0.68rem] tabular-nums">
                      {categoryCounts.get(category.slug) ?? 0}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
            {selectedCategoryName ?? "Todos los sabores"}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground" aria-live="polite">
            {filtered.length} producto{filtered.length !== 1 ? "s" : ""} disponible{filtered.length !== 1 ? "s" : ""}
            {searchQuery.trim() ? ` para “${searchQuery.trim()}”` : ""}
          </p>
        </div>
        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            <X data-icon="inline-start" aria-hidden="true" />
            Limpiar filtros
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/55 px-6 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <Search className="size-7 text-primary" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            No encontramos ese antojo
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Prueba con otro nombre o explora una categoría diferente.
          </p>
          <Button type="button" variant="outline" className="mt-5" onClick={clearFilters}>
            Ver todos los productos
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6">
          {filtered.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={index < 4}
              rating={reviewAggregates?.get(product.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
