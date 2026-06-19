import { cache } from "react";
import { supabase } from "./supabase";
import { slugify } from "./slug";
import type { Product, Category } from "./types";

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
    const categories = await getCategories();
    const category = categories.find((c) => c.id === product.category_id) ?? null;
    return { product, category };
  }
);
