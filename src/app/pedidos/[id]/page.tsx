"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CircleDashed,
  LoaderCircle,
  MapPin,
  PackageX,
  Store,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth, supabase } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/format";
import { getOrderStatusInfo, ORDER_STATUSES, MANAGED_STATUSES } from "@/lib/order-status";
import type { Order, OrderEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEP_FLOW = ["pending", "approved", "ready", "on_way", "delivered"] as const;

export default function PedidoDetallePage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const router = useRouter();
  const { user, initialized } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [events, setEvents] = useState<OrderEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async (id: string) => {
    const { data: orderData, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !orderData) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setOrder(orderData as Order);
    const { data: eventsData } = await supabase
      .from("order_events")
      .select("*")
      .eq("order_id", id)
      .order("created_at", { ascending: false });
    setEvents((eventsData ?? []) as OrderEvent[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (initialized && !user) router.replace("/auth");
  }, [initialized, user, router]);

  useEffect(() => {
    if (!user || !orderId) return;
    let active = true;
    void (async () => {
      const { data: orderData, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();
      if (!active) return;
      if (error || !orderData) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setOrder(orderData as Order);
      const { data: eventsData } = await supabase
        .from("order_events")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false });
      if (!active) return;
      setEvents((eventsData ?? []) as OrderEvent[]);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user, orderId]);

  useEffect(() => {
    if (!user || !orderId) return;
    const channel = supabase
      .channel(`order-${orderId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          const updated = payload.new as Order;
          const previous = payload.old as Order | null;
          if (previous && updated.status !== previous.status) {
            const nextInfo = getOrderStatusInfo(updated.status);
            toast.success(`Tu pedido ahora está en: ${nextInfo.label}`, {
              description: "Actualizamos el estado en tiempo real.",
            });
          }
          void loadOrder(orderId);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user, orderId, loadOrder]);

  const canCancel = useMemo(
    () =>
      order &&
      user &&
      order.user_id === user.id &&
      ["pending", "approved", "in_process"].includes(order.status),
    [order, user]
  );

  async function handleCancel() {
    if (!order || !user) return;
    if (!window.confirm("¿Seguro que deseas cancelar este pedido? Se devolverá el dinero según aplique.")) return;
    setCancelling(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token ?? "";
      const res = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ order_id: order.id }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        toast.error(data?.error ?? "No se pudo cancelar el pedido.");
        return;
      }
      toast.success("Pedido cancelado. El reembolso se procesará según el medio de pago.");
      await loadOrder(order.id);
    } catch {
      toast.error("No se pudo cancelar el pedido. Intenta nuevamente.");
    } finally {
      setCancelling(false);
    }
  }

  if (!initialized || loading) {
    return (
      <main className="mx-auto flex min-h-96 max-w-4xl items-center justify-center px-4">
        <p className="flex items-center text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Cargando pedido…
        </p>
      </main>
    );
  }

  if (notFound || !order) {
    return (
      <main className="mx-auto flex min-h-96 max-w-4xl flex-col items-center justify-center px-4 text-center">
        <PackageX className="size-10 text-muted-foreground/60" aria-hidden="true" />
        <h1 className="mt-4 font-heading text-2xl font-semibold">Pedido no encontrado</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No encontramos el pedido que buscas o no te pertenece.
        </p>
        <Button render={<Link href="/pedidos" />} className="mt-6">
          <ArrowLeft data-icon="inline-start" aria-hidden="true" /> Volver a mis pedidos
        </Button>
      </main>
    );
  }

  const statusInfo = getOrderStatusInfo(order.status);
  const stepIndex = STEP_FLOW.indexOf(order.status as (typeof STEP_FLOW)[number]);
  const isManaged = (MANAGED_STATUSES as readonly string[]).includes(order.status);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/pedidos"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Mis pedidos
      </Link>

      <header className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={`shrink-0 ${statusInfo.color}`}>{statusInfo.label}</Badge>
            <span className="text-xs text-muted-foreground">
              Pedido #{order.id.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Detalle del pedido
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {new Date(order.created_at).toLocaleDateString("es-PE", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        {canCancel && (
          <Button variant="destructive" onClick={() => void handleCancel()} disabled={cancelling}>
            {cancelling ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <X className="size-4" aria-hidden="true" />
            )}
            Cancelar pedido
          </Button>
        )}
      </header>

      {isManaged && stepIndex >= 0 ? (
        <Section title="Estado de tu pedido">
          <div className="grid grid-cols-5 gap-1.5">
            {STEP_FLOW.map((step, index) => {
              const stepInfo = ORDER_STATUSES[step];
              const active = index <= stepIndex;
              const isLast = index < STEP_FLOW.length - 1;
              return (
                <div key={step} className="flex flex-col items-center gap-1.5 text-center">
                  <div
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full border transition-colors",
                      index < stepIndex
                        ? "border-primary bg-primary text-primary-foreground"
                        : index === stepIndex
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border/60 text-muted-foreground/40"
                    )}
                    aria-hidden="true"
                  >
                    {index < stepIndex ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : index === stepIndex ? (
                      <CircleDashed className="size-4" aria-hidden="true" />
                    ) : (
                      <span className="size-1.5 rounded-full bg-current" />
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-[0.65rem] font-medium leading-tight sm:text-xs",
                      active ? "text-foreground" : "text-muted-foreground/60"
                    )}
                  >
                    {stepInfo.label}
                  </p>
                  {isLast && (
                    <span
                      className={cn(
                        "absolute left-1/2 top-4 h-px w-full -translate-x-1/2",
                        index < stepIndex ? "bg-primary" : "bg-border/50"
                      )}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-4 rounded-xl bg-muted/50 px-4 py-3 text-xs leading-5 text-muted-foreground">
            {statusInfo.description} Te avisamos por correo en cada cambio importante.
          </p>
        </Section>
      ) : (
        <Section title="Estado del pedido">
          <Badge className={`${statusInfo.color}`}>{statusInfo.label}</Badge>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{statusInfo.description}</p>
        </Section>
      )}

      <Section title="Detalle de compra">
        <ul className="divide-y divide-border/50">
          {(order.items ?? []).map((item, index) => (
            <li key={`${order.id}-${index}`} className="flex items-baseline justify-between gap-3 py-3">
              <span className="text-sm text-foreground">
                <span className="font-semibold text-[#7d3b1a] dark:text-primary">{item.quantity}×</span>{" "}
                {item.name}
              </span>
              <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                {formatCurrency(Number(item.unit_price) * Number(item.quantity))}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 space-y-1.5 border-t border-border/50 pt-4 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>
              {formatCurrency(
                (order.items ?? []).reduce(
                  (sum, item) => sum + Number(item.unit_price) * Number(item.quantity),
                  0
                )
              )}
            </span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Envío</span>
            <span>
              {Number(order.delivery_type === "delivery" ? order.delivery_cost ?? 0 : 0) === 0
                ? "Gratis"
                : formatCurrency(Number(order.delivery_cost ?? 0))}
            </span>
          </div>
          {Number(order.coupon_discount ?? 0) > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <span>Cupón {order.coupon_code}</span>
              <span>-{formatCurrency(Number(order.coupon_discount ?? 0))}</span>
            </div>
          )}
          {Number(order.points_discount ?? 0) > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <span>Puntos canjeados</span>
              <span>-{formatCurrency(Number(order.points_discount ?? 0))}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-border/50 pt-3 font-heading text-lg font-bold text-foreground">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(Number(order.total ?? 0))}</span>
          </div>
        </div>
      </Section>

      <Section title="Entrega">
        <div className="flex items-start gap-3">
          {order.delivery_type === "delivery" ? (
            <Truck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <Store className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          )}
          <div className="text-sm">
            <p className="font-semibold text-foreground">
              {order.delivery_type === "delivery"
                ? `Delivery a ${order.delivery_district ?? ""}`
                : "Recojo en local"}
            </p>
            {order.delivery_type === "delivery" && order.delivery_address && (
              <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                {order.delivery_address}
              </p>
            )}
          </div>
        </div>
      </Section>

      <Section title="Historial">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin historial disponible.</p>
        ) : (
          <ol className="space-y-4">
            {events.map((event) => (
              <li key={event.id} className="flex gap-3">
                <span className="mt-1 flex size-2 shrink-0 rounded-full bg-primary/60" aria-hidden="true" />
                <div className="min-w-0 text-sm">
                  <p className="font-medium text-foreground">
                    {eventLabel(event)}{" "}
                    {event.to_status && (
                      <span className="font-semibold text-[#7d3b1a] dark:text-primary">
                        {getOrderStatusInfo(event.to_status).label}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(event.created_at).toLocaleString("es-PE", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </main>
  );
}

function eventLabel(event: OrderEvent): string {
  if (event.event === "created") return "Pedido creado:";
  if (event.event === "email_sent") return "Notificación enviada.";
  if (event.event === "status_changed") {
    if (event.from_status === "pending" && event.to_status === "approved") return "Pago confirmado →";
  }
  return "Estado actualizado →";
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 rounded-2xl border border-border/60 bg-card p-5 shadow-sm sm:p-6">
      <h2 className="font-heading text-lg font-semibold text-foreground">{title}</h2>
      <div className="mt-3 relative">{children}</div>
    </section>
  );
}