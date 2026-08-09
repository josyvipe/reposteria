import type { SupabaseClient } from "@supabase/supabase-js";

interface RecordOrderEventOptions {
  fromStatus?: string | null;
  toStatus?: string | null;
  meta?: Record<string, unknown>;
}

/** Registra un evento de auditoría sobre un pedido (no lanza excepción). */
export async function recordOrderEvent(
  supabase: SupabaseClient,
  orderId: string,
  event: string,
  { fromStatus = null, toStatus = null, meta }: RecordOrderEventOptions = {}
): Promise<void> {
  const { error } = await supabase.from("order_events").insert({
    order_id: orderId,
    event,
    from_status: fromStatus,
    to_status: toStatus,
    meta: meta ?? null,
  });
  if (error) {
    console.warn(`[order_events] No se pudo registrar "${event}" para ${orderId}:`, error.message);
  }
}

/** Verifica si ya se envió un email de un tipo concreto (evita duplicados del webhook). */
export async function hasEmailBeenSent(
  supabase: SupabaseClient,
  orderId: string,
  type: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("order_events")
    .select("id")
    .eq("order_id", orderId)
    .eq("event", "email_sent")
    .eq("meta->>type", type)
    .limit(1);
  if (error) return false;
  return (data?.length ?? 0) > 0;
}

/** Marca que se envió un email de tipo concreto. */
export async function markEmailSent(
  supabase: SupabaseClient,
  orderId: string,
  type: string
): Promise<void> {
  await recordOrderEvent(supabase, orderId, "email_sent", {
    meta: { type },
  });
}