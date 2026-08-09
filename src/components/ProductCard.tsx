"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/CartContext";
import { slugify } from "@/lib/slug";
import { isOutOfStock } from "@/lib/stock";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const [imgError, setImgError] = useState(false);
  const slug = slugify(product.name);
  const soldOut = isOutOfStock(product);

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl">
      <Link
        href={`/productos/${slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
        aria-label={`Ver detalles de ${product.name}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {product.image_url && !imgError ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              priority={priority}
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={cn(
                "size-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center",
                "transition-transform duration-300 group-hover:scale-110"
              )}>
                <Star className="size-8 text-primary/40" aria-hidden="true" />
              </div>
            </div>
          )}
          {product.featured && (
            <Badge className="absolute left-3 top-3 bg-primary/90 text-primary-foreground backdrop-blur-sm">
              Destacado
            </Badge>
          )}
          {soldOut && (
            <Badge variant="destructive" className="absolute right-3 top-3 backdrop-blur-sm">
              Agotado
            </Badge>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
      </Link>
      <CardContent className="flex flex-1 flex-col p-5">
        {product.categories && (
          <span className="mb-0.5 text-xs font-medium text-muted-foreground tracking-wide uppercase">
            {product.categories.name}
          </span>
        )}
        <h3 className="text-balance font-heading text-xl font-semibold leading-tight text-foreground">
          <Link
            href={`/productos/${slug}`}
            className="transition-colors hover:text-primary focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-muted-foreground">
          {product.description}
        </p>
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t border-border/40 bg-muted/20 px-5 py-3.5">
        <span className="font-heading text-xl font-bold tabular-nums text-primary">
          {formatCurrency(product.price)}
        </span>
        <Button
          onClick={(event) => {
            event.preventDefault();
            addItem(product);
            toast.success(`${product.name} se agregó al carrito`);
          }}
          className="h-9 gap-1.5 px-3"
          disabled={soldOut}
          aria-label={
            soldOut
              ? `${product.name} agotado`
              : `Agregar ${product.name} al carrito`
          }
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          {soldOut ? "Agotado" : "Agregar"}
        </Button>
      </CardFooter>
    </Card>
  );
}
