"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/format";
import { slugify } from "@/lib/slug";
import type { Product } from "@/lib/types";

interface RelatedProductsCarouselProps {
  products: Product[];
}

export default function RelatedProductsCarousel({ products }: RelatedProductsCarouselProps) {
  const { addItem } = useCart();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track || products.length === 0) return;
    const target = Math.min(Math.max(index, 0), products.length - 1);
    const card = track.children.item(target) as HTMLElement | null;
    card?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }, [products.length]);

  const move = useCallback((direction: -1 | 1) => {
    scrollToIndex(activeIndex + direction);
  }, [activeIndex, scrollToIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    const updateActiveIndex = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const cards = Array.from(track.children) as HTMLElement[];
        if (cards.length === 0) return;
        const nextIndex = cards.reduce((closest, card, index) => {
          const currentDistance = Math.abs(cards[closest].offsetLeft - track.scrollLeft);
          const nextDistance = Math.abs(card.offsetLeft - track.scrollLeft);
          return nextDistance < currentDistance ? index : closest;
        }, 0);
        setActiveIndex(nextIndex);
      });
    };

    track.addEventListener("scroll", updateActiveIndex, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", updateActiveIndex);
    };
  }, []);

  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-products-title" className="border-t border-border/40 bg-muted/20 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-5">
          <div>
            <Badge variant="secondary" className="mb-3">También para ti</Badge>
            <h2 id="related-products-title" className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Sigue descubriendo sabores
            </h2>
            <p className="mt-2 max-w-xl text-pretty text-sm leading-6 text-muted-foreground sm:text-base">
              Más opciones artesanales que combinan con tu elección.
            </p>
          </div>

          <div className="hidden shrink-0 gap-2 sm:flex">
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              onClick={() => move(-1)}
              disabled={activeIndex === 0}
              aria-label="Ver productos anteriores"
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              onClick={() => move(1)}
              disabled={activeIndex === products.length - 1}
              aria-label="Ver productos siguientes"
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Carrusel de productos relacionados"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              move(-1);
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              move(1);
            }
          }}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product, index) => {
            const slug = slugify(product.name);
            const showImage = Boolean(product.image_url) && !failedImages.has(product.id);

            return (
              <article
                key={product.id}
                aria-label={`${index + 1} de ${products.length}: ${product.name}`}
                className="group min-w-[82%] snap-start overflow-hidden rounded-3xl border border-border/50 bg-card shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl sm:min-w-[19rem] lg:min-w-[21rem]"
              >
                <Link href={`/productos/${slug}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    {showImage ? (
                      <Image
                        src={product.image_url!}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 640px) 82vw, 336px"
                        onError={() => {
                          setFailedImages((current) => new Set(current).add(product.id));
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                        <Sparkles className="size-12 text-primary/35" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    {product.featured && (
                      <Badge className="absolute left-4 top-4">Favorito</Badge>
                    )}
                  </div>
                </Link>

                <div className="flex min-h-48 flex-col p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {product.categories?.name ?? "Artesanal"}
                  </p>
                  <h3 className="mt-1 text-balance font-heading text-xl font-semibold">
                    <Link href={`/productos/${slug}`} className="transition-colors hover:text-primary">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-5 text-muted-foreground">
                    {product.description ?? "Preparado artesanalmente para ti."}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="font-heading text-xl font-bold tabular-nums text-primary">
                      {formatCurrency(product.price)}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        addItem(product);
                        toast.success(`${product.name} se agregó al carrito`);
                      }}
                      aria-label={`Agregar ${product.name} al carrito`}
                    >
                      <ShoppingBag data-icon="inline-start" aria-hidden="true" />
                      Agregar
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-2 flex items-center gap-3" aria-hidden="true">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-border/60">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${((activeIndex + 1) / products.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold tabular-nums text-muted-foreground">
            {String(activeIndex + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
