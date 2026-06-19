"use client";

import { useMemo, useState, useId } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import ProductCard from "@/components/ProductCard";
import type { Product, Category } from "@/lib/types";

interface ProductosFiltersProps {
  products: Product[];
  categories: Category[];
}

export default function ProductosFilters({ products, categories }: ProductosFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const selectId = useId();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCategory = selectedCategory
        ? p.category_id === categories.find((c) => c.slug === selectedCategory)?.id
        : true;
      const matchSearch = q
        ? p.name.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false)
        : true;
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery, categories]);

  const hasFilters = searchQuery.length > 0 || selectedCategory.length > 0;

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            inputMode="search"
            placeholder="Buscar postres por nombre o descripción…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9 h-10"
            aria-label="Buscar postres"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Limpiar búsqueda"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="relative w-full sm:w-56">
          <label htmlFor={selectId} className="sr-only">
            Filtrar por categoría
          </label>
          <select
            id={selectId}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-input bg-background pl-3 pr-9 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <p aria-live="polite">
          {filtered.length} producto{filtered.length !== 1 ? "s" : ""} disponible{filtered.length !== 1 ? "s" : ""}
        </p>
        {hasFilters && (
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("");
            }}
            className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
            <Search className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-foreground">
            No encontramos resultados
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Intenta con otros términos o cambia la categoría
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 4} />
          ))}
        </div>
      )}
    </>
  );
}
