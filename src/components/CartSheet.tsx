"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, LoaderCircle, Minus, Plus, Trash2, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { useAuth, supabase } from "@/context/AuthContext";
import {
  DELIVERY_DISTRICTS,
  DELIVERY_FEE,
  getDeliveryDistrictFromProfile,
  type DeliveryDistrict,
  type DeliveryType,
} from "@/lib/delivery";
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
              type="button"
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
              type="button"
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Aumentar cantidad"
            >
              <Plus className="size-3" />
            </button>
          </div>
          <button
            type="button"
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
  const { user } = useAuth();
  const [checkingOut, setCheckingOut] = useState(false);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("pickup");
  const [district, setDistrict] = useState<DeliveryDistrict>(DELIVERY_DISTRICTS[0]);
  const [address, setAddress] = useState("");
  const [useProfileAddress, setUseProfileAddress] = useState(false);
  const [loadingProfileAddress, setLoadingProfileAddress] = useState(false);

  const deliveryCost = deliveryType === "delivery" ? DELIVERY_FEE : 0;
  const grandTotal = totalPrice + deliveryCost;

  async function handleUseProfileAddress(checked: boolean) {
    setUseProfileAddress(checked);
    if (!checked || !user) return;

    setLoadingProfileAddress(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("address")
      .eq("id", user.id)
      .maybeSingle();
    setLoadingProfileAddress(false);

    if (error || !data?.address) {
      toast.info("Completa tu dirección en Mi perfil antes de usarla.");
      setUseProfileAddress(false);
      return;
    }

    const profileDistrict = getDeliveryDistrictFromProfile(
      user.user_metadata?.delivery_district,
      data.address
    );

    if (!profileDistrict) {
      toast.info("Selecciona Abancay o Tamburco en Mi perfil.");
      setUseProfileAddress(false);
      return;
    }

    setDistrict(profileDistrict);
    setAddress(data.address);
    toast.success(`Dirección de ${profileDistrict} aplicada al pedido.`);
  }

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

  const canCheckout =
    deliveryType === "pickup" ||
    (district && address.trim().length >= 5);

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
            <CartItemRow
              key={`${item.product.id}-${item.addons.map((a) => a.id).sort().join(",")}`}
              item={item}
            />
          ))}
        </div>

        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Método de entrega
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDeliveryType("pickup")}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                deliveryType === "pickup"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:border-border hover:text-foreground"
              }`}
            >
              <Store className="size-4" />
              Recoger en local
            </button>
            <button
              type="button"
              onClick={() => setDeliveryType("delivery")}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                deliveryType === "delivery"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:border-border hover:text-foreground"
              }`}
            >
              <Truck className="size-4" />
              Envío a domicilio
            </button>
          </div>

          {deliveryType === "delivery" && (
            <div className="space-y-3 pt-1">
              <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                Delivery disponible únicamente en los distritos de Abancay y Tamburco,
                provincia de Abancay. Se agregan S/.{DELIVERY_FEE.toFixed(2)} al pedido.
              </div>
              <div>
                <label htmlFor="district" className="mb-1 block text-xs font-medium text-foreground">
                  Distrito
                </label>
                <select
                  id="district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as DeliveryDistrict)}
                  disabled={useProfileAddress || loadingProfileAddress}
                  className="flex h-9 w-full rounded-md border border-border/60 bg-transparent px-3 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {DELIVERY_DISTRICTS.map((deliveryDistrict) => (
                    <option key={deliveryDistrict} value={deliveryDistrict}>
                      {deliveryDistrict}
                    </option>
                  ))}
                </select>
              </div>

              {user && (
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={useProfileAddress}
                    onChange={(e) => void handleUseProfileAddress(e.target.checked)}
                    disabled={loadingProfileAddress}
                    className="size-3.5 rounded border-border/60 accent-primary"
                  />
                  {loadingProfileAddress ? (
                    <><LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> Cargando dirección…</>
                  ) : useProfileAddress ? (
                    <><CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden="true" /> Dirección de mi perfil aplicada</>
                  ) : (
                    "Usar dirección de mi perfil"
                  )}
                </label>
              )}

              <div>
                <label htmlFor="delivery-address" className="mb-1 block text-xs font-medium text-foreground">
                  Dirección de entrega
                </label>
                <Input
                  id="delivery-address"
                  name="delivery-address"
                  autoComplete="street-address"
                  placeholder="Ej.: Av. Díaz Bárcenas 123…"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={useProfileAddress || loadingProfileAddress}
                  required
                  minLength={5}
                  maxLength={200}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border/40 px-6 py-4">
        <div className="mb-1 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium">S/.{totalPrice.toFixed(2)}</span>
        </div>
        <div className="mb-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Envío</span>
          <span className="font-medium">
            {deliveryType === "pickup" ? (
              <span className="text-green-600 dark:text-green-400">Gratis</span>
            ) : (
              `S/.${deliveryCost.toFixed(2)}`
            )}
          </span>
        </div>
        <Separator className="mb-4" />
        <div className="mb-4 flex items-center justify-between">
          <span className="font-heading text-base font-semibold">Total</span>
          <span className="font-heading text-xl font-bold text-primary">
            S/.{grandTotal.toFixed(2)}
          </span>
        </div>
        <Button
          className="w-full"
          size="lg"
          disabled={checkingOut || !canCheckout}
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
                body: JSON.stringify({
                  items: cartItems,
                  user_id: user?.id ?? null,
                  customer: user
                    ? {
                        name: user.user_metadata?.full_name ?? undefined,
                        email: user.email ?? undefined,
                      }
                    : undefined,
                  delivery_type: deliveryType,
                  delivery_district: deliveryType === "delivery" ? district : null,
                  delivery_address: deliveryType === "delivery" ? address.trim() : null,
                }),
              });

              if (!res.ok) {
                const errorData = (await res.json().catch(() => null)) as { error?: string } | null;
                throw new Error(errorData?.error ?? "No se pudo iniciar el pago");
              }

              const data = await res.json();
              clearCart();
              window.location.href = data.init_point;
            } catch (error) {
              console.error(error);
              toast.error(
                error instanceof Error
                  ? error.message
                  : "Error al procesar el pago. Intenta nuevamente."
              );
              setCheckingOut(false);
            }
          }}
        >
          {checkingOut ? "Procesando…" : "Ir a Pagar"}
        </Button>
      </div>
    </div>
  );
}
