import { NextResponse } from "next/server";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";
import { MANAGED_STATUSES } from "@/lib/order-status";
import {
  recordOrderEvent,
  hasEmailBeenSent,
  markEmailSent,
} from "@/lib/order-events";
import { sendOrderEmail, type OrderEmailType } from "@/lib/email";
import type { Order, OrderEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ id: string }>;
}

/** Estado admin → tipo de correo que se notifica al cliente */
const EMAIL_BY_STATUS: Partial<Record<string, OrderEmailType>> = {
  pending: "confirmed",
  ready: "ready",
  on_way: "on_way",
  delivered: "delivered",
};

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { status?: string } | null;

  if (!body?.status || !(MANAGED_STATUSES as readonly string[]).includes(body.status)) {
    return NextResponse.json({ error: "Selecciona un estado válido." }, { status: 400 });
  }

  const supabase = getServiceClient();

  try {
    const { data: order, error: fetchError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !order) {
      return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
    }

    const currentStatus = order.status;
    const nextStatus = body.status;

    if (currentStatus === nextStatus) {
      return NextResponse.json({ ...order, events: [] });
    }

    const updatedAt = new Date().toISOString();
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status: nextStatus, updated_at: updatedAt })
      .eq("id", id);

    if (updateError) {
      console.error("[admin/orders] Update error:", updateError);
      return NextResponse.json({ error: "No se pudo actualizar el pedido." }, { status: 500 });
    }

    await recordOrderEvent(supabase, id, "status_changed", {
      fromStatus: currentStatus,
      toStatus: nextStatus,
      meta: { by_admin: true, admin_id: auth.userId },
    });

    // Notificación por email (deduplicada).
    const emailType = EMAIL_BY_STATUS[nextStatus];
    if (emailType && !(await hasEmailBeenSent(supabase, id, emailType))) {
      const result = await sendOrderEmail(order as Order, emailType);
      if (result.sent) {
        await markEmailSent(supabase, id, emailType);
      }
    }

    const { data: eventsData } = await supabase
      .from("order_events")
      .select("*")
      .eq("order_id", id)
      .order("created_at", { ascending: false })
      .limit(10);

    return NextResponse.json({ ...order, status: nextStatus, events: (eventsData ?? []) as OrderEvent[] });
  } catch (error) {
    console.error("[admin/orders] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}