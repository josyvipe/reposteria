"use client";

import { useEffect, useState, useCallback } from "react";
import {
  LoaderCircle,
  Store,
  Truck,
  TimerReset,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { getAdminOrders, updateOrderStatus, type OrderWithEvents } from "@/lib/admin";
import {
  MANAGED_STATUSES,
  getOrderStatusInfo,
  type ManagedStatus,
} from "@/lib/order-status";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const FILTER_STATUSES = ["all", ...MANAGED_STATUSES, "rejected", "cancelled"] as const;

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<OrderWithEvents[]>([]);
  const [filter, setFilter] = useState<(typeof FILTER_STATUSES)[number]>("all");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async (status?: string) => {
    try {
      setOrders(await getAdminOrders(status));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudieron cargar los pedidos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((error) => {
        if (active) toast.error(error instanceof Error ? error.message : "No se pudieron cargar los pedidos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleChangeStatus(order: OrderWithEvents, status: ManagedStatus) {
    if (order.status === status || savingId) return;
    setSavingId(order.id);
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, ...updated } : o)));
      toast.success(`Pedido ${order.id.slice(0, 8).toUpperCase()} → ${getOrderStatusInfo(status).label}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo actualizar el pedido.");
    } finally {
      setSavingId(null);
    }
  }

  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Pedidos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestiona el estado de cada pedido y notifica al cliente automáticamente.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="pedidos-filter" className="sr-only">Filtrar por estado</label>
          <select
            id="pedidos-filter"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value as typeof filter);
              setLoading(true);
              void load(e.target.value);
            }}
            className="h-9 rounded-lg border border-border/60 bg-card px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                {f === "all" ? "Todos los estados" : getOrderStatusInfo(f).label}
              </option>
            ))}
          </select>
        </div>
      </header>

      {loading ? (
        <p className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Cargando pedidos…
        </p>
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/70 px-6 py-12 text-center text-sm text-muted-foreground">
          No hay pedidos para este filtro.
        </p>
      ) : (
        <ul className="space-y-4">
          {visible.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onStatus={handleChangeStatus}
              isSaving={savingId === order.id}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({
  order,
  onStatus,
  isSaving,
}: {
  order: OrderWithEvents;
  onStatus: (order: OrderWithEvents, status: ManagedStatus) => void;
  isSaving: boolean;
}) {
  const info = getOrderStatusInfo(order.status);
  const lastEmails = (order.events ?? []).filter((e) => e.event === "email_sent").length;

  return (
    <li className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-1 text-[0.68rem] font-semibold", info.color)}>
              {info.label}
            </span>
            <span className="text-xs text-muted-foreground">Pedido #{order.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <p className="mt-3 text-sm font-medium text-foreground">
            {order.customer?.name || "Cliente"}
            {order.customer?.email && (
              <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
                <Mail className="size-3" aria-hidden="true" /> {order.customer.email}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {new Date(order.created_at).toLocaleString("es-PE", {
              day: "2-digit",
              month: "long",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <ul className="mt-3 space-y-1 text-sm text-foreground">
            {(order.items ?? []).map((item, index) => (
              <li key={`${order.id}-${index}`} className="flex items-baseline gap-2">
                <span className="font-semibold text-[#7d3b1a] dark:text-primary">{item.quantity}×</span>
                <span>{item.name}</span>
                <span className="ml-auto pl-3 text-xs tabular-nums text-muted-foreground">
                  {formatCurrency(Number(item.unit_price) * Number(item.quantity))}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            {order.delivery_type === "delivery" ? (
              <span className="inline-flex items-center gap-1">
                <Truck className="size-3.5 text-primary" aria-hidden="true" /> Delivery a {order.delivery_district} · {order.delivery_address}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Store className="size-3.5 text-primary" aria-hidden="true" /> Recojo en local
              </span>
            )}
            {lastEmails > 0 && (
              <span className="mt-1 block">📧 {lastEmails} correo{lastEmails > 1 ? "s" : ""} enviado</span>
            )}
          </p>
        </div>

        <div className="shrink-0 sm:min-w-40 sm:border-l sm:border-border/50 sm:pl-5 sm:text-right">
          <p className="font-heading text-2xl font-bold tabular-nums text-[#8a421d] dark:text-primary">
            {formatCurrency(Number(order.total ?? 0))}
          </p>
          <div className="mt-3 flex flex-wrap justify-start gap-1.5 sm:justify-end">
            {MANAGED_STATUSES.map((status) => {
              const active = order.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    if (status === order.status) return;
                    void onStatus(order, status);
                  }}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold transition-colors disabled:opacity-50",
                    active
                      ? "border-primary bg-primary/10 text-[#7d3b1a] dark:text-primary"
                      : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  {getOrderStatusInfo(status).label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {order.events && order.events.length > 0 && (
        <div className="flex items-start gap-3 border-t border-border/50 bg-muted/30 px-5 py-3 text-xs text-muted-foreground sm:px-6">
          <TimerReset className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="leading-5">
            {order.events
              .slice(0, 3)
              .map((event) => {
                const from = event.from_status ? getOrderStatusInfo(event.from_status).label : "creado";
                const to = event.to_status ? getOrderStatusInfo(event.to_status).label : "—";
                return event.event === "email_sent"
                  ? `Correo enviado`
                  : `Estado: ${from} → ${to}`;
              })
              .join(" · ")}
            {order.events.length > 3 && <span> · …</span>}
          </p>
        </div>
      )}
    </li>
  );
}

const FILTERS: readonly (typeof FILTER_STATUSES)[number][] = FILTER_STATUSES;