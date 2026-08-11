import type { SupabaseClient } from "@supabase/supabase-js";

/** Valor de cada punto en soles: 1 punto = S/ 0.05 (100 puntos = S/ 5). */
export const POINTS_VALUE = 0.05;

/** Puntos mínimos que se pueden canjear en un pedido. */
export const MIN_REDEEM = 100;

export function pointsToSoles(points: number): number {
  return Math.round(points * POINTS_VALUE * 100) / 100;
}

export function solesToPoints(amount: number): number {
  return Math.floor(amount / POINTS_VALUE);
}

/**
 * Canjea puntos del cliente al confirmar el checkout.
 * Clampa la cantidad pedida al saldo disponible y al monto máximo permitido.
 * Devuelve la cantidad realmente canjeada y el descuento asociado.
 */
export async function redeemPoints(
  supabase: SupabaseClient,
  userId: string,
  requested: number,
  maxAllowedSoles: number
): Promise<{ points: number; discount: number; error?: string }> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("points_balance")
    .eq("id", userId)
    .maybeSingle();

  if (error) return { points: 0, discount: 0, error: "No pudimos validar tus puntos." };

  const balance = Number(profile?.points_balance ?? 0);
  if (balance < MIN_REDEEM) {
    return {
      points: 0,
      discount: 0,
      error: `Necesitas al menos ${MIN_REDEEM} puntos para canjear.`,
    };
  }

  const maxAffordable = solesToPoints(maxAllowedSoles);
  const points = Math.min(
    balance,
    Math.max(0, requested),
    Math.max(0, maxAffordable)
  );
  if (points < MIN_REDEEM) {
    return {
      points: 0,
      discount: 0,
      error: `Mínimo ${MIN_REDEEM} puntos por canje.`,
    };
  }

  const discount = pointsToSoles(points);

  const { error: deductError } = await supabase.rpc("redeem_points", {
    p_user_id: userId,
    p_points: points,
    p_reason: "canje en checkout",
  });

  if (deductError) {
    // Si la función RPC no existe aún, actualizamos manualmente.
    const balanceNow = Number(profile?.points_balance ?? 0);
    if (balanceNow < points) {
      return { points: 0, discount: 0, error: "Saldo de puntos insuficiente." };
    }
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ points_balance: balanceNow - points })
      .eq("id", userId);
    if (updateError) {
      return { points: 0, discount: 0, error: "No pudimos canjear tus puntos ahora." };
    }
  }

  return { points, discount };
}

/**
 * Devuelve los puntos que el cliente canjeó en un pedido cancelado/reembolsado.
 * Usa el RPC `restore_redeemed_points` y cae a una actualización manual si no existe.
 */
export async function restoreRedeemedPoints(
  supabase: SupabaseClient,
  userId: string,
  orderId: string,
  points: number
): Promise<void> {
  if (points <= 0) return;
  const { error } = await supabase.rpc("restore_redeemed_points", {
    p_user_id: userId,
    p_order_id: orderId,
    p_points: points,
  });
  if (error) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("points_balance")
      .eq("id", userId)
      .maybeSingle();
    const balanceNow = Number(profile?.points_balance ?? 0);
    await supabase
      .from("profiles")
      .update({ points_balance: balanceNow + points })
      .eq("id", userId);
    await supabase.from("points_ledger").insert({
      user_id: userId,
      order_id: orderId,
      amount: points,
      reason: "reversion canje",
    });
  }
}