"use client";

import { useState } from "react";
import Image from "next/image";
import { ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [imgError, setImgError] = useState(false);

  return (
    <Card className="group overflow-hidden border border-border/50 bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {product.image_url && !imgError ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={cn(
              "size-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center",
              "transition-transform duration-300 group-hover:scale-110"
            )}>
              <Star className="size-8 text-primary/40" />
            </div>
          </div>
        )}
        {product.featured && (
          <Badge className="absolute left-3 top-3 bg-primary/90 text-primary-foreground backdrop-blur-sm">
            Destacado
          </Badge>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <CardContent className="p-4">
        <div className="mb-1">
          {product.categories && (
            <span className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
              {product.categories.name}
            </span>
          )}
        </div>
        <h3 className="font-heading text-lg font-semibold text-foreground leading-tight">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
          {product.description}
        </p>
      </CardContent>
      <CardFooter className="flex items-center justify-between p-4 pt-0">
        <span className="font-heading text-xl font-bold text-primary">
          S/.{product.price.toFixed(2)}
        </span>
        <Button
          size="sm"
          onClick={() => addItem(product)}
          className="gap-1.5"
        >
          <ShoppingBag className="size-4" />
          Agregar
        </Button>
      </CardFooter>
    </Card>
  );
}
