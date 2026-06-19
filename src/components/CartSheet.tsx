"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import type { CartItem as CartItemType } from "@/lib/types";

function itemUnitPrice(item: CartItemType): number {
  return item.product.price + item.addons.reduce((sum, a) => sum + a.price, 0);
}

function CartItemRow({ item }: { item: CartItemType }) {
  const { removeItem, updateQuantity } = useCart();
  const [imgError, setImgError] = useState(false);
  const unit = itemUnitPrice(item);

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
          {item.addons.length > 0 && (
            <ul className="mt-0.5 text-xs text-muted-foreground">
              {item.addons.map((a) => (
                <li key={a.id}>+ {a.name}</li>
              ))}
            </ul>
          )}
          <p className="text-sm font-semibold text-primary">
            S/.{(unit * item.quantity).toFixed(2)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-border/60">
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Reducir cantidad"
            >
              <Minus className="size-3" />
            </button>
            <span className="flex size-7 items-center justify-center text-xs font-medium">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Aumentar cantidad"
            >
              <Plus className="size-3" />
            </button>
          </div>
          <button
            onClick={() => removeItem(item.product.id)}
            className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-destructive"
            aria-label="Eliminar del carrito"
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
  const [checkingOut, setCheckingOut] = useState(false);

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-border/40 px-6 py-4">
          <h2 className="font-heading text-lg font-semibold">Tu Carrito</h2>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
              <svg className="size-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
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
          {items.map((item, idx) => (
            <CartItemRow key={`${item.product.id}-${idx}`} item={item} />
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
        <Button
          className="w-full"
          size="lg"
          disabled={checkingOut}
          onClick={async () => {
            setCheckingOut(true);
            try {
              const cartItems = items.map((i) => ({
                id: i.product.id,
                name: i.product.name,
                quantity: i.quantity,
                unit_price: i.product.price + i.addons.reduce((s, a) => s + a.price, 0),
              }));

              const res = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items: cartItems }),
              });

              if (!res.ok) throw new Error("Checkout failed");

              const data = await res.json();
              clearCart();
              window.location.href = data.init_point;
            } catch (err) {
              console.error(err);
              setCheckingOut(false);
            }
          }}
        >
          {checkingOut ? "Procesando..." : "Ir a Pagar"}
        </Button>
      </div>
    </div>
  );
}
