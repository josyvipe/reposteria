"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ClipboardList,
  PackageCheck,
  Scale,
  TriangleAlert,
  ArrowRight,
  RefreshCcw,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAdminOrders, getAdminProducts, type OrderWithEvents } from "@/lib/admin";
import { getOrderStatusInfo } from "@/lib/order-status";
import { isOutOfStock, isLowStock } from "@/lib/stock";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";

const REVENUE_STATUSES = new Set(["approved", "ready", "on_way", "delivered"]);

interface OrdersStats {
  total: number;
  byStatus: Record<string, number>;
  revenue: number;
  recent: OrderWithEvents[];
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<OrderWithEvents[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [ordersData, productsData] = await Promise.all([
        getAdminOrders(),
        getAdminProducts(),
      ]);
      setOrders(ordersData);
      setProducts(productsData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudieron cargar los datos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getAdminOrders(), getAdminProducts()])
      .then(([ordersData, productsData]) => {
        if (!active) return;
        setOrders(ordersData);
        setProducts(productsData);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(error instanceof Error ? error.message : "No se pudieron cargar los datos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useOrdersStats(orders);

  const lowStock = products
    .filter((p) => isLowStock(p))
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
    .slice(0, 6);

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Resumen</h1>
          <p className="mt-1 text-sm text-muted-foreground">Panorama general de tu negocio.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { setLoading(true); void load(); }} className="gap-1.5">
          <RefreshCcw className="size-4" aria-hidden="true" /> Actualizar
        </Button>
      </header>

      {loading ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Cargando datos…</p>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard icon={ClipboardList} label="Pedidos" value={String(stats.total)} />
            <StatCard icon={PackageCheck} label="En preparación" value={String(stats.byStatus.pending ?? 0)} />
            <StatCard icon={Scale} label="Entregados" value={String(stats.byStatus.delivered ?? 0)} />
            <StatCard icon={Scale} label="Ingresos" value={formatCurrency(Number(stats.revenue))} highlight />
          </section>

          <section className="grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold">Pedidos recientes</h2>
                <Link href="/admin/pedidos" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80">
                  Ver todos <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              {stats.recent.length === 0 ? (
                <EmptyState label="Aún no hay pedidos registrados." />
              ) : (
                <ul className="mt-4 divide-y divide-border/50">
                  {stats.recent.map((order) => {
                    const info = getOrderStatusInfo(order.status);
                    return (
                      <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {order.customer?.name ?? "Cliente"} · {order.items?.[0]?.name ?? "Pedido"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            #{order.id.slice(0, 8).toUpperCase()} ·{" "}
                            {new Date(order.created_at).toLocaleDateString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-sm font-semibold tabular-nums">{formatCurrency(Number(order.total))}</span>
                          <Badge className={`shrink-0 ${info.color}`}>{info.label}</Badge>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold">Stock & inventario</h2>
                <Link href="/admin/productos" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80">
                  Gestionar <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              {lowStock.length === 0 ? (
                <EmptyState label="Todo el stock está saludable." />
              ) : (
                <ul className="mt-4 space-y-2">
                  {lowStock.map((product) => (
                    <li key={product.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/50 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.categories?.name ?? "Sin categoría"}</p>
                      </div>
                      <Badge variant={isOutOfStock(product) ? "destructive" : "outline"}>
                        <TriangleAlert className="mr-1 size-3" aria-hidden="true" />
                        {isOutOfStock(product) ? "Agotado" : `${product.stock} uds`}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {products.some((p) => isOutOfStock(p)) && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300/40 bg-amber-500/5 px-5 py-4 text-sm">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
              <p className="text-muted-foreground">
                Tienes <strong className="text-foreground">{products.filter((p) => isOutOfStock(p)).length} productos agotados</strong>.
                Actualiza su stock desde <Link href="/admin/productos" className="font-medium text-primary underline">Productos</Link> para volver a venderlos.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function useOrdersStats(orders: OrderWithEvents[]): OrdersStats {
  const byStatus: Record<string, number> = {};
  let revenue = 0;
  for (const order of orders) {
    byStatus[order.status] = (byStatus[order.status] ?? 0) + 1;
    if (REVENUE_STATUSES.has(order.status)) {
      revenue += Number(order.total ?? 0);
    }
  }
  const recent = [...orders]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);
  return { total: orders.length, byStatus, revenue, recent };
}

function StatCard({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-primary/10 bg-card p-4 shadow-sm">
      <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-[#7d3b1a] dark:text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <p className={`mt-3 font-heading text-2xl font-bold tabular-nums ${highlight ? "text-primary" : "text-foreground"}`}>{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 px-6 py-10 text-center">
      <ShoppingBag className="size-7 text-muted-foreground/60" aria-hidden="true" />
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}