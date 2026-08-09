import { NextResponse } from "next/server";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";
import type { OrderEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

interface OrderRow {
  id: string;
  status: string;
  [key: string]: unknown;
  order_events?: OrderEvent[];
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const supabase = getServiceClient();
    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    let query = supabase
      .from("orders")
      .select("*, order_events(*)")
      .order("created_at", { ascending: false })
      .limit(200);

    if (status && status !== "all") {
      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) {
      console.error("[admin/orders] Error:", error);
      return NextResponse.json({ error: "No se pudieron cargar los pedidos." }, { status: 500 });
    }

    const orders = (data ?? []).map((order) => {
      const { order_events, ...rest } = order as OrderRow;
      return { ...rest, events: order_events ?? [] };
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("[admin/orders] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}