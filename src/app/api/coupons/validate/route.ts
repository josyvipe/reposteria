import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/server-supabase";
import { validateCoupon } from "@/lib/coupons";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { code?: string; total?: number; user_id?: string | null }
      | null;

    const code = body?.code ?? "";
    const total = Number(body?.total ?? 0);
    if (!Number.isFinite(total) || total <= 0) {
      return NextResponse.json({ error: "Subtotal inválido." }, { status: 400 });
    }

    const result = await validateCoupon(getServiceClient(), code, total, body?.user_id ?? null);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ code: result.coupon.code, discount: result.discount });
  } catch (error) {
    console.error("[coupons/validate] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}