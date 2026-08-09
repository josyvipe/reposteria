export interface OrderStatusInfo {
  label: string;
  /** Clases de badge para la UI */
  color: string;
  /** Descripción corta para admin */
  description: string;
}

/**
 * Estados de pedido. Los estados de pago los fija el webhook de MercadoPago;
 * los estados de preparación los mueve el admin (en preparación → confirmado →
 * listo → en camino → entregado).
 */
export const ORDER_STATUSES: Record<string, OrderStatusInfo> = {
  pending: {
    label: "En preparación",
    color: "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-300",
    description: "Recibido, esperando preparación.",
  },
  approved: {
    label: "Confirmado",
    color: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-300",
    description: "Pago aprobado y pedido confirmado.",
  },
  ready: {
    label: "Listo para retirar",
    color: "bg-sky-100 text-sky-900 dark:bg-sky-900/30 dark:text-sky-300",
    description: "Listo para recojo en local.",
  },
  on_way: {
    label: "En camino",
    color: "bg-indigo-100 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-300",
    description: "Delivery en ruta hacia el cliente.",
  },
  delivered: {
    label: "Entregado",
    color: "bg-primary/10 text-[#743718] dark:text-primary",
    description: "Pedido completado y entregado.",
  },
  rejected: {
    label: "Rechazado",
    color: "bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-300",
    description: "El pago fue rechazado.",
  },
  cancelled: {
    label: "Cancelado",
    color: "bg-muted text-muted-foreground",
    description: "Pedido cancelado.",
  },
  refunded: {
    label: "Reembolsado",
    color: "bg-blue-100 text-blue-900 dark:bg-blue-900/30 dark:text-blue-300",
    description: "Se devolvió el dinero al cliente.",
  },
  chargeback: {
    label: "Contracargo",
    color: "bg-orange-100 text-orange-900 dark:bg-orange-900/30 dark:text-orange-300",
    description: "Disputa/contracargo iniciada por el banco.",
  },
  in_process: {
    label: "Pago en proceso",
    color: "bg-yellow-100 text-yellow-900 dark:bg-yellow-900/30 dark:text-yellow-300",
    description: "El pago se está procesando.",
  },
  unknown: {
    label: "Estado desconocido",
    color: "bg-muted text-muted-foreground",
    description: "No se pudo determinar el estado.",
  },
};

/** Estados que el admin puede asignar manualmente */
export const MANAGED_STATUSES = [
  "pending",
  "approved",
  "ready",
  "on_way",
  "delivered",
] as const;

export type ManagedStatus = (typeof MANAGED_STATUSES)[number];

export const ORDER_DELIVERY_LABEL: Record<"pickup" | "delivery", string> = {
  pickup: "Recojo en local",
  delivery: "Delivery",
};

export function getOrderStatusInfo(status: string): OrderStatusInfo {
  return ORDER_STATUSES[status] ?? ORDER_STATUSES.unknown;
}