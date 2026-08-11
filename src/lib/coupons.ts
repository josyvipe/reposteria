import type { SupabaseClient } from "@supabase/supabase-js";
import type { Coupon } from "./types";

export interface CouponValidation {
  coupon: Coupon;
  discount: number;
}

export interface CouponError {
  error: string;
}

/**
 * Calcula el descuento de un cupón sobre un subtotal.
 * - type 'percent': value 5 = 5%.
 * - type 'fixed': value 5 = S/ 5 de descuento.
 * Respeta min_order y max_discount (para porcentaje).
 */
export function computeCouponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal < Number(coupon.min_order)) return 0;
  let discount: number;
  if (coupon.type === "percent") {
    discount = subtotal * (Number(coupon.value) / 100);
    if (coupon.max_discount !== null && coupon.max_discount !== undefined) {
      discount = Math.min(discount, Number(coupon.max_discount));
    }
  } else {
    discount = Number(coupon.value);
  }
  return Math.min(discount, subtotal);
}

function isWithinWindow(coupon: Coupon, now: Date): boolean {
  if (coupon.starts_at && new Date(coupon.starts_at) > now) return false;
  if (coupon.expires_at && new Date(coupon.expires_at) < now) return false;
  return true;
}

/**
 * Valida un cupón contra la base de datos (server-side).
 * No consume el cupón: solo verifica disponibilidad y calcula el descuento.
 */
export async function validateCoupon(
  supabase: SupabaseClient,
  code: string,
  subtotal: number,
  userId?: string | null
): Promise<CouponValidation | CouponError> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { error: "Ingresa un código de cupón." };

  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("code", normalized)
    .maybeSingle();

  if (error) {
    console.error("[coupons] Error en la consulta:", error.message);
    return { error: "No pudimos validar el cupón ahora." };
  }
  if (!coupon) return { error: "El cupón no existe o está inactivo." };

  const c = coupon as Coupon;
  const now = new Date();

  if (!c.active) return { error: "Este cupón ya no está activo." };
  if (!isWithinWindow(c, now)) return { error: "Este cupón está fuera de vigencia." };
  if (subtotal < Number(c.min_order)) {
    return {
      error: `Este cupón aplica a partir de ${Number(c.min_order).toFixed(2)} soles de compra.`,
    };
  }
  if (c.usage_limit !== null && c.usage_limit !== undefined) {
    if (c.used_count >= c.usage_limit) {
      return { error: "Este cupón agotó sus usos. ¡Gracias por tu interés!" };
    }
  }

  // Límite por usuario (1 vez por cuenta).
  if (userId) {
    const { data: userUses } = await supabase
      .from("orders")
      .select("id")
      .eq("coupon_code", normalized)
      .eq("user_id", userId);
    if ((userUses?.length ?? 0) > 0) {
      return { error: "Ya usaste este cupón en un pedido anterior." };
    }
  }

  const discount = computeCouponDiscount(c, subtotal);
  if (discount <= 0) {
    return { error: "Este cupón no genera descuento en este pedido." };
  }

  return { coupon: c, discount: Math.round(discount * 100) / 100 };
}