import { cache } from "react";
import { supabase } from "./supabase";
import { slugify } from "./slug";
import type { Product, Category, ReviewAggregate } from "./types";

function logFetchError(scope: string, err: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[products] ${scope} no disponible:`, err);
  }
}

export const getCategories = cache(async (): Promise<Category[]> => {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_url")
    .order("name");
  if (error) {
    logFetchError("categorías", error.message);
    return [];
  }
  if (!data || data.length === 0) {
    logFetchError(
      "categorías",
      "0 filas. Verifica RLS (supabase/rls-policies.sql) o que la tabla tenga datos."
    );
  }
  return (data ?? []) as Category[];
});

export const getProducts = cache(async (): Promise<Product[]> => {
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug, description, image_url)")
    .order("created_at", { ascending: false });
  if (error) {
    logFetchError("productos", error.message);
    return [];
  }
  if (!data || data.length === 0) {
    logFetchError(
      "productos",
      "0 filas. Verifica RLS (supabase/rls-policies.sql) o que la tabla tenga datos."
    );
  }
  return (data ?? []) as Product[];
});

export const getFeaturedProducts = cache(async (): Promise<Product[]> => {
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug, description, image_url)")
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(8);
  if (error) {
    logFetchError("destacados", error.message);
    return [];
  }
  if (!data || data.length === 0) {
    logFetchError(
      "destacados",
      "0 filas. Verifica RLS (supabase/rls-policies.sql) o que la tabla tenga datos."
    );
  }
  return (data ?? []) as Product[];
});

export const getProductBySlug = cache(
  async (slug: string): Promise<{ product: Product; category: Category | null } | null> => {
    const products = await getProducts();
    const product = products.find((p) => slugify(p.name) === slug);
    if (!product) return null;
    const category = product.categories ?? null;
    return { product, category };
  }
);

/** Promedio y cantidad de reseñas por producto (para el catálogo). */
export const getReviewAggregates = cache(
  async (): Promise<Map<string, ReviewAggregate>> => {
    const { data, error } = await supabase
      .from("reviews")
      .select("product_id, rating");
    if (error) {
      logFetchError("reseñas", error.message);
      return new Map();
    }
    const totals = new Map<string, { sum: number; count: number }>();
    for (const row of data ?? []) {
      const entry = totals.get(row.product_id) ?? { sum: 0, count: 0 };
      entry.sum += Number(row.rating);
      entry.count += 1;
      totals.set(row.product_id, entry);
    }
    const result = new Map<string, ReviewAggregate>();
    for (const [productId, value] of totals) {
      result.set(productId, { avg: value.sum / value.count, count: value.count });
    }
    return result;
  }
);
