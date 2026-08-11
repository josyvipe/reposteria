import { supabase } from "@/context/AuthContext";

/** Devuelve los ids de productos favoritos del usuario. */
export async function getFavoriteIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("favorites")
    .select("product_id")
    .eq("user_id", userId);
  if (error) return [];
  return (data ?? []).map((row) => row.product_id as string);
}

/** Agrega o quita un favorito y devuelve true si ahora es favorito. */
export async function toggleFavorite(
  userId: string,
  productId: string
): Promise<{ isFavorite: boolean; error?: string }> {
  const { data: existing } = await supabase
    .from("favorites")
    .select("product_id")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);
    if (error) return { isFavorite: true, error: error.message };
    return { isFavorite: false };
  }

  const { error } = await supabase
    .from("favorites")
    .insert({ user_id: userId, product_id: productId });
  if (error) return { isFavorite: false, error: error.message };
  return { isFavorite: true };
}