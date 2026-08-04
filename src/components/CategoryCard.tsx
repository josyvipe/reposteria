"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Category } from "@/lib/types";

interface CategoryCardProps {
  category: Category;
  priority?: boolean;
}

export default function CategoryCard({ category, priority = false }: CategoryCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(category.image_url) && !imageFailed;

  return (
    <Link
      href={`/productos?categoria=${category.slug}`}
      className="group relative min-h-72 overflow-hidden rounded-3xl border border-border/50 bg-card shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label={`Ver productos de la categoría ${category.name}`}
    >
      {showImage ? (
        <Image
          src={category.image_url!}
          alt=""
          fill
          priority={priority}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklch,var(--primary)_20%,transparent),transparent_45%),linear-gradient(145deg,var(--muted),var(--card))]">
          <div className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/15 bg-background/50 text-primary backdrop-blur-sm">
            <Sparkles className="size-8" aria-hidden="true" />
          </div>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-balance font-heading text-xl font-semibold">{category.name}</h3>
            {category.description && (
              <p className="mt-1 line-clamp-2 text-sm leading-5 text-white/75">
                {category.description}
              </p>
            )}
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
