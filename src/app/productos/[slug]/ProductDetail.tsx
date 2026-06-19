"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Plus, Minus, Check, ArrowLeft, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/context/CartContext";
import { ADDONS } from "@/lib/addons";
import type { Product, SelectedAddon } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductDetailProps {
  product: Product;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const { addItem } = useCart();
  const [imgError, setImgError] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [quantity, setQuantity] = useState(1);

  const addonsPrice = useMemo(
    () =>
      ADDONS.filter((a) => selected.has(a.id)).reduce(
        (sum, a) => sum + a.price,
        0
      ),
    [selected]
  );
  const unitPrice = product.price + addonsPrice;
  const totalPrice = unitPrice * quantity;

  const toggleAddon = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAdd = () => {
    const addons: SelectedAddon[] = ADDONS.filter((a) => selected.has(a.id)).map(
      (a) => ({ id: a.id, name: a.name, price: a.price })
    );
    for (let i = 0; i < quantity; i++) {
      addItem(product, addons);
    }
    toast.success(`${quantity} × ${product.name} agregado${quantity > 1 ? "s" : ""} al carrito`, {
      description: addons.length > 0
        ? `Con ${addons.length} extra${addons.length > 1 ? "s" : ""}: ${addons.map((a) => a.name).join(", ")}`
        : `Total: S/.${totalPrice.toFixed(2)}`,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="mb-6">
        <Link
          href="/productos"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a productos
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted shadow-sm">
          {product.image_url && !imgError ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
              <Star className="size-24 text-primary/30" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex flex-col">
          {product.categories && (
            <Link
              href={`/productos?categoria=${product.categories.slug}`}
              className="mb-2 text-xs font-medium uppercase tracking-widest text-primary transition-colors hover:text-primary/80"
            >
              {product.categories.name}
            </Link>
          )}
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {product.name}
          </h1>
          {product.description && (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-heading text-3xl font-bold text-primary">
              S/.{unitPrice.toFixed(2)}
            </span>
            {addonsPrice > 0 && (
              <span className="text-sm text-muted-foreground">
                (S/.{product.price.toFixed(2)} + S/.{addonsPrice.toFixed(2)} extras)
              </span>
            )}
          </div>

          <div className="mt-8">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Personaliza tu postre
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Agrega ingredientes extra para hacerlo único.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2" role="list">
              {ADDONS.map((addon) => {
                const isSelected = selected.has(addon.id);
                return (
                  <li key={addon.id} className="flex">
                    <button
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all",
                        isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border/60 bg-card hover:border-primary/40"
                      )}
                    >
                      <addon.icon
                        className="size-7 shrink-0 self-start mt-0.5 text-primary"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {addon.name}
                          </span>
                          <span className="text-sm font-semibold text-primary shrink-0">
                            +S/.{addon.price.toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {addon.description}
                        </p>
                      </div>
                      <div
                        className={cn(
                          "flex size-5 shrink-0 self-start mt-0.5 items-center justify-center rounded-full border transition-colors",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border"
                        )}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="size-3" />}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <Card className="mt-8 border-border/50 bg-card p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Cantidad</p>
                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex size-8 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    aria-label="Reducir cantidad"
                    disabled={quantity <= 1}
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex size-8 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Aumentar cantidad"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="font-heading text-2xl font-bold text-primary">
                  S/.{totalPrice.toFixed(2)}
                </p>
              </div>
            </div>
            <Button
              size="lg"
              onClick={handleAdd}
              className="mt-4 w-full gap-2"
              aria-label={`Agregar ${quantity} ${product.name} al carrito`}
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              Agregar al carrito
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
