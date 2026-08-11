import { NextResponse } from "next/server";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
    }
    const allowed = new Set([
      "code",
      "type",
      "value",
      "min_order",
      "max_discount",
      "active",
      "usage_limit",
      "starts_at",
      "expires_at",
    ]);
    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
      if (!allowed.has(key)) continue;
      if (key === "code") patch.code = String(value).trim().toUpperCase();
      else patch[key] = value;
    }
    if (patch.code !== undefined && (patch.code as string).length < 2) {
      return NextResponse.json({ error: "El código debe tener al menos 2 caracteres." }, { status: 400 });
    }
    const { data, error } = await getServiceClient()
      .from("coupons")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "Ya existe un cupón con ese código." }, { status: 409 });
      }
      console.error("[admin/coupons] Patch error:", error);
      return NextResponse.json({ error: "No se pudo actualizar el cupón." }, { status: 500 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("[admin/coupons] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  try {
    const { error } = await getServiceClient().from("coupons").delete().eq("id", id);
    if (error) {
      console.error("[admin/coupons] Delete error:", error);
      return NextResponse.json({ error: "No se pudo eliminar el cupón." }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/coupons] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}