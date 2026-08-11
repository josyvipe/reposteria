"use client";

import { useMemo, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Plus, Minus, Check, ArrowLeft, Star, Leaf, Ruler, Clock3, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/CartContext";
import { getProductAddonGroups } from "@/lib/addons";
import { slugify } from "@/lib/slug";
import { isOutOfStock, maxPurchaseQuantity } from "@/lib/stock";
import ProductReviews from "./ProductReviews";
import type { Product, SelectedAddon } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

interface ProductDetailProps {
  product: Product;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const { addItem } = useCart();
  const [imgError, setImgError] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<Set<string>>(new Set());
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const slug = slugify(product.name);
  const addonGroups = useMemo(() => getProductAddonGroups(slug), [slug]);
  const hasAddons = addonGroups.length > 0;
  const allProductAddons = useMemo(
    () => addonGroups.flatMap((g) => g.addons),
    [addonGroups]
  );
  const soldOut = isOutOfStock(product);
  const maxQty = maxPurchaseQuantity(product, 99);

  const sizeExtraPrice = useMemo(() => {
    if (!selectedSize || !product.size_options) return 0;
    const found = product.size_options.find(s => s.label === selectedSize);
    return found ? found.price_extra : 0;
  }, [selectedSize, product.size_options]);

  const addonsPrice = useMemo(
    () =>
      allProductAddons.filter((a) => selectedAddons.has(a.id)).reduce(
        (sum, a) => sum + a.price,
        0
      ) + sizeExtraPrice,
    [selectedAddons, allProductAddons, sizeExtraPrice]
  );
  const unitPrice = product.price + addonsPrice;
  const totalPrice = unitPrice * quantity;

  const toggleAddon = useCallback((id: string) => {
    setSelectedAddons((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSize = useCallback((label: string) => {
    setSelectedSize((prev) => prev === label ? null : label);
  }, []);

  const handleAdd = () => {
    if (soldOut) return;
    const addons: SelectedAddon[] = allProductAddons.flatMap((a) =>
      selectedAddons.has(a.id) ? [{ id: a.id, name: a.name, price: a.price }] : []
    );
    if (selectedSize && product.size_options) {
      const size = product.size_options.find(s => s.label === selectedSize);
      if (size && size.price_extra > 0) {
        addons.push({ id: `size-${size.label}`, name: size.label, price: size.price_extra });
      }
    }
    for (let i = 0; i < quantity; i++) {
      addItem(product, addons);
    }
    toast.success(`${quantity} × ${product.name} agregado${quantity > 1 ? "s" : ""} al carrito`, {
      description: addons.length > 0
        ? `Con ${addons.length} extra${addons.length > 1 ? "s" : ""}: ${addons.map((a) => a.name).join(", ")}`
        : `Total: ${formatCurrency(totalPrice)}`,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Ruta de navegación" className="mb-6">
        <Link
          href="/productos"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a productos
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="group relative aspect-square overflow-hidden rounded-[2rem] border border-border/40 bg-muted shadow-xl shadow-foreground/5">
            {product.image_url && !imgError ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                sizes="(max-width: 1024px) 100vw, 50vw"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                <Star className="size-24 text-primary/30" aria-hidden="true" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            <Badge className="absolute left-5 top-5 shadow-sm">Hecho al momento</Badge>
            {soldOut && (
              <Badge variant="destructive" className="absolute right-5 top-5 shadow-sm">
                Agotado
              </Badge>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="flex flex-col gap-2 rounded-2xl border border-border/50 bg-card p-3 sm:flex-row sm:items-center">
              <Clock3 className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-xs font-medium leading-4">Preparación artesanal</span>
            </div>
            <div className="flex flex-col gap-2 rounded-2xl border border-border/50 bg-card p-3 sm:flex-row sm:items-center">
              <Truck className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-xs font-medium leading-4">Delivery por S/ 5</span>
            </div>
            <div className="flex flex-col gap-2 rounded-2xl border border-border/50 bg-card p-3 sm:flex-row sm:items-center">
              <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-xs font-medium leading-4">Pago protegido</span>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          {product.categories && (
            <Link
              href={`/productos?categoria=${product.categories.slug}`}
              className="mb-2 text-xs font-medium uppercase tracking-widest text-primary transition-colors hover:text-primary/80"
            >
              {product.categories.name}
            </Link>
          )}
          <h1 className="text-balance font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {product.name}
          </h1>
          {product.description && (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          {product.ingredients && (
            <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
              <Leaf className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span><strong className="text-foreground">Ingredientes:</strong> {product.ingredients}</span>
            </div>
          )}

          {product.size_options && product.size_options.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Ruler className="size-4 text-primary" aria-hidden="true" />
                <span>Tamaño</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Seleccionar tamaño">
                {product.size_options.map((opt) => {
                  const isActive = selectedSize === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => toggleSize(opt.label)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-[color,background-color,border-color,box-shadow,transform]",
                        isActive
                          ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                          : "border-border/60 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      )}
                    >
                      {opt.label}{opt.price_extra > 0 ? ` (+${formatCurrency(opt.price_extra)})` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-baseline gap-3" aria-live="polite">
            <span className="font-heading text-4xl font-bold tabular-nums text-primary">
              {formatCurrency(unitPrice)}
            </span>
            {addonsPrice > 0 && (
              <span className="text-sm text-muted-foreground">
                ({formatCurrency(product.price)} + {formatCurrency(addonsPrice)} en extras)
              </span>
            )}
          </div>

          {hasAddons && (
            <div className="mt-8 space-y-6">
              <div>
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Personaliza tu postre
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Agrega ingredientes extra para hacerlo único.
                </p>
              </div>
              {addonGroups.map((group) => (
                <fieldset key={group.label}>
                  <legend className="mb-3 text-sm font-medium text-foreground">
                    {group.label}
                  </legend>
                  <ul className="grid gap-2 sm:grid-cols-2" role="list">
                    {group.addons.map((addon) => {
                      const isSelected = selectedAddons.has(addon.id);
                      return (
                        <li key={addon.id} className="flex">
                          <button
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            aria-pressed={isSelected}
                            className={cn(
                              "group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-[color,background-color,border-color,box-shadow,transform]",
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
                                  +{formatCurrency(addon.price)}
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
                </fieldset>
              ))}
            </div>
          )}

          <Card className="mt-8 rounded-2xl border-border/50 bg-card p-4 shadow-lg shadow-foreground/5">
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
                    onClick={() => setQuantity((q) => Math.min(q + 1, maxQty))}
                    className="flex size-8 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    aria-label="Aumentar cantidad"
                    disabled={quantity >= maxQty || soldOut}
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="font-heading text-2xl font-bold tabular-nums text-primary" aria-live="polite">
                  {formatCurrency(totalPrice)}
                </p>
              </div>
            </div>
            <Button
              size="lg"
              onClick={handleAdd}
              disabled={soldOut}
              className="mt-4 w-full gap-2"
              aria-label={
                soldOut
                  ? `${product.name} agotado`
                  : `Agregar ${quantity} ${product.name} al carrito`
              }
            >
              <ShoppingBag data-icon="inline-start" aria-hidden="true" />
              {soldOut ? "Producto agotado" : "Agregar al carrito"}
            </Button>
            {soldOut && product.stock === 0 && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Este producto se agotó. Te avisamos cuando vuelva a estar disponible.
              </p>
            )}
          </Card>
        </div>
      </div>

      <ProductReviews productId={product.id} />
    </div>
  );
}
