"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";

function CartItemRow({ item }: { item: { product: Product; quantity: number } }) {
  const { removeItem, updateQuantity } = useCart();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex gap-4">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
        {item.product.image_url && !imgError ? (
          <Image
            src={item.product.image_url}
            alt={item.product.name}
            fill
            className="object-cover"
            sizes="80px"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <div className="size-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <h3 className="text-sm font-medium text-foreground">{item.product.name}</h3>
          <p className="text-sm font-semibold text-primary">
            S/.{(item.product.price * item.quantity).toFixed(2)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-border/60">
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <Minus className="size-3" />
            </button>
            <span className="flex size-7 items-center justify-center text-xs font-medium">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <Plus className="size-3" />
            </button>
          </div>
          <button
            onClick={() => removeItem(item.product.id)}
            className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CartSheet() {
  const { items, totalPrice, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-border/40 px-6 py-4">
          <h2 className="font-heading text-lg font-semibold">Tu Carrito</h2>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
              <svg className="size-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
            </div>
            <p className="text-sm text-muted-foreground">Tu carrito está vacío</p>
            <p className="mt-1 text-xs text-muted-foreground">Agrega algunos postres para empezar</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/40 px-6 py-4">
        <h2 className="font-heading text-lg font-semibold">
          Tu Carrito ({items.length})
        </h2>
        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={clearCart}>
          Vaciar
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4">
          {items.map((item) => (
            <CartItemRow key={item.product.id} item={item} />
          ))}
        </div>
      </div>

      <div className="border-t border-border/40 px-6 py-4">
        <div className="mb-1 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium">S/.{totalPrice.toFixed(2)}</span>
        </div>
        <div className="mb-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Envío</span>
          <span className="font-medium text-muted-foreground">Calculado al pagar</span>
        </div>
        <Separator className="mb-4" />
        <div className="mb-4 flex items-center justify-between">
          <span className="font-heading text-base font-semibold">Total</span>
          <span className="font-heading text-xl font-bold text-primary">
            S/.{totalPrice.toFixed(2)}
          </span>
        </div>
        <Button className="w-full" size="lg">
          Ir a Pagar
        </Button>
      </div>
    </div>
  );
}
