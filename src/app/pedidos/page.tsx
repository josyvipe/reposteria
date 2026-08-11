"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Coins, LoaderCircle, PackageCheck, ShoppingBag, Store, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, supabase } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/format";
import { getOrderStatusInfo } from "@/lib/order-status";

interface Order {
  id: string;
  preference_id: string;
  status: string;
  total: number;
  items: { name: string; quantity: number; unit_price: number }[];
  created_at: string;
  delivery_type: "pickup" | "delivery" | null;
  delivery_district: string | null;
  delivery_address: string | null;
  delivery_cost: number | null;
}

export default function PedidosPage() {
  const { user, initialized, profile } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (initialized && !user) router.replace("/auth");
  }, [initialized, user, router]);

const fetchOrders = useCallback(() => {
    void supabase
      .from("orders")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setLoadError("No pudimos cargar tus pedidos. Inténtalo nuevamente.");
        else {
          setOrders((data ?? []) as Order[]);
          setLoadError("");
        }
        setLoadingOrders(false);
      });
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setLoadError("No pudimos cargar tus pedidos. Inténtalo nuevamente.");
        else {
          setOrders((data ?? []) as Order[]);
          setLoadError("");
        }
        setLoadingOrders(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("orders-list-live")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `user_id=eq.${user.id}` },
        () => fetchOrders()
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user, fetchOrders]);

  if (!initialized || !user) return null;

  const totalSpent = orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + Number(order.total ?? 0), 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-card px-6 py-8 shadow-[0_22px_70px_-48px_color-mix(in_oklch,var(--primary)_70%,transparent)] sm:px-9">
        <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7d3b1a] dark:text-primary">Mi cuenta</p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">Mis pedidos</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Revisa tus compras, importes y modalidad de entrega.</p>
          </div>
        </div>
      </header>

      {!loadingOrders && orders.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border/60 bg-card p-4">
            <PackageCheck className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 font-heading text-2xl font-bold">{orders.length}</p>
            <p className="text-xs text-muted-foreground">Pedidos registrados</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-4">
            <ShoppingBag className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 font-heading text-2xl font-bold">{formatCurrency(totalSpent)}</p>
            <p className="text-xs text-muted-foreground">Consumo acumulado</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-border/60 bg-card p-4 sm:col-span-1">
            <Coins className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 font-heading text-2xl font-bold">
              {Number(profile?.points_balance ?? 0).toLocaleString("es-PE")}
            </p>
            <p className="text-xs text-muted-foreground">Puntos de fidelidad</p>
          </div>
        </div>
      )}

      {loadingOrders ? (
        <div className="flex min-h-64 items-center justify-center text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" />
          Cargando pedidos…
        </div>
      ) : loadError ? (
        <p className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive" role="alert">{loadError}</p>
      ) : orders.length === 0 ? (
        <div className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/55 px-6 text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <ShoppingBag className="size-7 text-primary" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-2xl font-semibold">Aún no tienes pedidos</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">Cuando realices una compra aparecerá aquí con todos sus detalles.</p>
          <Button render={<Link href="/productos" />} className="mt-5">Explorar productos <ArrowRight data-icon="inline-end" /></Button>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          {orders.map((order) => {
            const status = getOrderStatusInfo(order.status);
            return (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-colors hover:border-primary/40">
                <Link href={`/pedidos/${order.id}`} className="block">
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${status.color}`}>{status.label}</span>
                        <span className="text-xs text-muted-foreground">Pedido #{order.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                      <p className="mt-3 text-xs capitalize text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString("es-PE", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                      <ul className="mt-3 space-y-1.5 text-sm text-foreground">
                        {(order.items ?? []).map((item, index) => (
                          <li key={`${order.id}-${index}`} className="flex items-baseline gap-2">
                            <span className="font-semibold text-[#7d3b1a] dark:text-primary">{item.quantity}×</span>
                            <span>{item.name}</span>
                            <span className="ml-auto pl-3 text-xs tabular-nums text-muted-foreground">{formatCurrency(item.unit_price * item.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="shrink-0 border-t border-border/50 pt-4 sm:min-w-44 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 sm:text-right">
                      <p className="text-xs text-muted-foreground">Total pagado</p>
                      <p className="mt-1 font-heading text-2xl font-bold text-[#8a421d] dark:text-primary">{formatCurrency(Number(order.total ?? 0))}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary">Ver detalle <ArrowRight data-icon="inline-end" className="size-3.5" /></p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 border-t border-border/50 bg-muted/30 px-5 py-3.5 text-xs text-muted-foreground sm:px-6">
                    {order.delivery_type === "delivery" ? <Truck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> : <Store className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />}
                    <div>
                      <p className="font-medium text-foreground">{order.delivery_type === "delivery" ? `Delivery a ${order.delivery_district}` : "Recojo en local"}</p>
                      {order.delivery_type === "delivery" && <p className="mt-0.5">{order.delivery_address} · Delivery {formatCurrency(Number(order.delivery_cost ?? 0))}</p>}
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}