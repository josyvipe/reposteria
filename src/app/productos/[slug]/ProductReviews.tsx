"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquareHeart, Send, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { getReviews, getMyReview, submitReview } from "@/lib/reviews";
import type { Review, ReviewAggregate } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductReviewsProps {
  productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [aggregate, setAggregate] = useState<ReviewAggregate>({ avg: 0, count: 0 });
  const [myReview, setMyReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [response, mine] = await Promise.all([
      getReviews(productId),
      user ? getMyReview(productId, user.id) : Promise.resolve(null),
    ]);
    setReviews(response.reviews);
    setAggregate(response.aggregate);
    if (mine) {
      setMyReview(mine);
      setRating(mine.rating);
      setComment(mine.comment ?? "");
    } else {
      setMyReview(null);
      setRating(0);
      setComment("");
    }
    setLoading(false);
  }, [productId, user]);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getReviews(productId),
      user ? getMyReview(productId, user.id) : Promise.resolve(null),
    ]).then(([response, mine]) => {
      if (!active) return;
      setReviews(response.reviews);
      setAggregate(response.aggregate);
      if (mine) {
        setMyReview(mine);
        setRating(mine.rating);
        setComment(mine.comment ?? "");
      } else {
        setMyReview(null);
        setRating(0);
        setComment("");
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [productId, user]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      toast.info("Inicia sesión para dejar tu reseña.");
      return;
    }
    if (rating < 1 || rating > 5) {
      toast.error("Selecciona de 1 a 5 estrellas.");
      return;
    }
    if (comment.trim().length > 500) {
      toast.error("La reseña no puede superar 500 caracteres.");
      return;
    }
    setSaving(true);
    try {
      const result = await submitReview(productId, rating, comment.trim());
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(myReview ? "Reseña actualizada." : "¡Gracias por tu reseña!");
      setMyReview(result.review ?? null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="reseñas" className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="reseñas-title">
      <h2 id="reseñas-title" className="font-heading text-3xl font-bold tracking-tight text-foreground">
        Reseñas
      </h2>

      {loading ? (
        <p className="mt-4 text-sm text-muted-foreground">Cargando reseñas…</p>
      ) : (
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 bg-card/55 px-6 py-10 text-center">
                <MessageSquareHeart className="mx-auto size-8 text-muted-foreground/60" aria-hidden="true" />
                <p className="mt-3 text-sm text-muted-foreground">
                  Sé el primero en dejar una reseña de este postre.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Stars rating={review.rating} />
                        <p className="mt-1 truncate text-sm font-semibold text-foreground">
                          {review.author_name ?? "Cliente de Llau Dì"}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString("es-PE", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    {review.comment && (
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{review.comment}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#7d3b1a] dark:text-primary">
                Valoración promedio
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-heading text-4xl font-bold text-foreground">
                  {aggregate.count > 0 ? aggregate.avg.toFixed(1) : "—"}
                </span>
                <span className="text-sm text-muted-foreground">
                  {aggregate.count > 0 ? (
                    <>
                      {aggregate.count} {aggregate.count === 1 ? "reseña" : "reseñas"}
                    </>
                  ) : (
                    "Aún sin reseñas"
                  )}
                </span>
              </div>
              {aggregate.count > 0 && <Stars rating={Math.round(aggregate.avg)} />}
            </div>

            <form onSubmit={(event) => void handleSubmit(event)} className="rounded-2xl border border-border/50 bg-card p-5 shadow-sm">
              <h3 className="font-heading text-base font-semibold">
                {myReview ? "Tu reseña" : "Cuéntanos tu experiencia"}
              </h3>
              {!user ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => (window.location.href = "/auth")}
                    className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    Inicia sesión
                  </button>{" "}
                  para dejar tu reseña.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="mb-1 text-xs font-medium text-muted-foreground">Tu calificación</p>
                    <div className="flex items-center gap-1" role="radiogroup" aria-label="Calificación en estrellas">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${star} estrella${star > 1 ? "s" : ""}`}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(star)}
                          className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Star
                            className={cn(
                              "size-6 transition-colors",
                              (hoverRating || rating) >= star
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/40"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    rows={3}
                    maxLength={500}
                    placeholder="¿Cómo te fue con este postre? (opcional)"
                    className="w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">{comment.length}/500</span>
                    <Button type="submit" size="sm" disabled={saving} className="gap-1.5">
                      {saving ? "Guardando…" : myReview ? "Actualizar" : "Publicar"}
                      {!saving && <Send className="size-3.5" aria-hidden="true" />}
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "size-4",
            rating >= star ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}