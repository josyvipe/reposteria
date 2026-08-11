import { NextResponse } from "next/server";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";

export const dynamic = "force-dynamic";

function normalizeInput(body: unknown): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  const raw = body as Record<string, unknown> | null;
  const code = String(raw?.code ?? "").trim().toUpperCase();
  if (code.length < 2) return { ok: false, error: "El código debe tener al menos 2 caracteres." };

  const type = raw?.type;
  if (type !== "percent" && type !== "fixed") {
    return { ok: false, error: "Selecciona un tipo de descuento válido." };
  }
  const value = Number(raw?.value);
  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, error: "Ingresa un valor de descuento mayor a 0." };
  }
  if (type === "percent" && value > 100) {
    return { ok: false, error: "El porcentaje no puede superar 100%." };
  }
  const minOrder = Number(raw?.min_order ?? 0);
  if (!Number.isFinite(minOrder) || minOrder < 0) {
    return { ok: false, error: "El monto mínimo debe ser mayor o igual a 0." };
  }
  const maxDiscountRaw = raw?.max_discount;
  const maxDiscount =
    maxDiscountRaw === null || maxDiscountRaw === undefined || maxDiscountRaw === ""
      ? null
      : Number(maxDiscountRaw);
  if (maxDiscount !== null && (!Number.isFinite(maxDiscount) || Number(maxDiscount) <= 0)) {
    return { ok: false, error: "El descuento máximo debe ser mayor a 0." };
  }
  const usageLimitRaw = raw?.usage_limit;
  const usageLimit =
    usageLimitRaw === null || usageLimitRaw === undefined || usageLimitRaw === ""
      ? null
      : Number(usageLimitRaw);
  if (usageLimit !== null && (!Number.isInteger(usageLimit) || Number(usageLimit) <= 0)) {
    return { ok: false, error: "El límite de usos debe ser un entero mayor a 0." };
  }

  return {
    ok: true,
    value: {
      code,
      type,
      value,
      min_order: minOrder,
      max_discount: maxDiscount,
      usage_limit: usageLimit,
      active: raw?.active !== false,
      starts_at: raw?.starts_at ? String(raw.starts_at) : null,
      expires_at: raw?.expires_at ? String(raw.expires_at) : null,
    },
  };
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;
  try {
    const { data, error } = await getServiceClient()
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[admin/coupons] Error:", error);
      return NextResponse.json({ error: "No se pudieron cargar los cupones." }, { status: 500 });
    }
    return NextResponse.json(data ?? []);
  } catch (error) {
    console.error("[admin/coupons] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;
  try {
    const body = await request.json().catch(() => null);
    const normalized = normalizeInput(body);
    if (!normalized.ok) {
      return NextResponse.json({ error: normalized.error }, { status: 400 });
    }
    const { data, error } = await getServiceClient()
      .from("coupons")
      .insert(normalized.value)
      .select("*")
      .single();
    if (error) {
      if (error.message.includes("duplicate") || error.code === "23505") {
        return NextResponse.json({ error: "Ya existe un cupón con ese código." }, { status: 409 });
      }
      console.error("[admin/coupons] Insert error:", error);
      return NextResponse.json({ error: "No se pudo crear el cupón." }, { status: 500 });
    }
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("[admin/coupons] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}