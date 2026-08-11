import { supabase } from "@/context/AuthContext";
import type { Review, ReviewAggregate } from "./types";

export interface ReviewResponse {
  reviews: Review[];
  aggregate: ReviewAggregate;
}

/** Carga las reseñas de un producto (público). */
export async function getReviews(productId: string): Promise<ReviewResponse> {
  const res = await fetch(`/api/reviews?product_id=${encodeURIComponent(productId)}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return { reviews: [], aggregate: { avg: 0, count: 0 } };
  const data = (await res.json()) as ReviewResponse;
  return data;
}

/** Carga la reseña del usuario actual sobre este producto (si existe). */
export async function getMyReview(productId: string, userId: string): Promise<Review | null> {
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("user_id", userId)
    .maybeSingle();
  return (data as Review | null) ?? null;
}

export function computeAggregate(reviews: Review[]): ReviewAggregate {
  if (reviews.length === 0) return { avg: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0);
  return { avg: total / reviews.length, count: reviews.length };
}

/** Publica o actualiza la reseña del usuario logueado. */
export async function submitReview(
  productId: string,
  rating: number,
  comment: string
): Promise<{ review?: Review; error?: string }> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token ?? "";
  const res = await fetch("/api/reviews", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ product_id: productId, rating, comment }),
  });
  const data = (await res.json().catch(() => null)) as { review?: Review; error?: string } | null;
  if (!res.ok || !data?.review) {
    return { error: data?.error ?? "No se pudo guardar tu reseña." };
  }
  return { review: data.review };
}