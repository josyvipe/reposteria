export const ORDER_STATUSES = {
  pending: {
    label: "Pendiente",
    color: "bg-amber-100 text-amber-800",
    description: "Estamos a la espera de confirmar tu pago con Mercado Pago.",
  },
  in_process: {
    label: "Pago en proceso",
    color: "bg-blue-100 text-blue-800",
    description: "Tu pago se está procesando. Actualizaremos el estado en unos minutos.",
  },
  approved: {
    label: "Pago aprobado",
    color: "bg-emerald-100 text-emerald-800",
    description: "¡Pago confirmado! Estamos preparando tu pedido.",
  },
  ready: {
    label: "Preparado",
    color: "bg-indigo-100 text-indigo-800",
    description: "Tu pedido está listo para entrega o recojo.",
  },
  on_way: {
    label: "En camino",
    color: "bg-violet-100 text-violet-800",
    description: "¡Tu pedido ya está en camino!",
  },
  delivered: {
    label: "Entregado",
    color: "bg-emerald-100 text-emerald-800",
    description: "Pedido entregado. ¡Gracias por tu compra!",
  },
  cancelled: {
    label: "Cancelado",
    color: "bg-rose-100 text-rose-800",
    description: "Tu pedido fue cancelado. Si realizaste un pago, se reembolsará pronto.",
  },
  rejected: {
    label: "Rechazado",
    color: "bg-rose-100 text-rose-800",
    description: "El pago fue rechazado. Puedes intentar comprar nuevamente.",
  },
  refunded: {
    label: "Reembolsado",
    color: "bg-slate-200 text-slate-700",
    description: "Tu pago fue reembolsado. Gracias por tu confianza.",
  },
} as const;

export const MANAGED_STATUSES = [
  "pending",
  "approved",
  "ready",
  "on_way",
  "delivered",
] as const;

export type ManagedStatus = (typeof MANAGED_STATUSES)[number];

export function getOrderStatusInfo(status: string): {
  label: string;
  color: string;
  description: string;
} {
  return ORDER_STATUSES[status as keyof typeof ORDER_STATUSES] ?? {
    label: status,
    color: "bg-muted text-muted-foreground",
    description: "Estado del pedido.",
  };
}