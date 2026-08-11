import { NextResponse } from "next/server";
import { MercadoPagoConfig, Payment, PaymentRefund } from "mercadopago";
import { requireUser, getServiceClient } from "@/lib/server-supabase";
import { recordOrderEvent, hasEmailBeenSent, markEmailSent } from "@/lib/order-events";
import { restoreRedeemedPoints } from "@/lib/points";
import { sendOrderEmail } from "@/lib/email";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

const accessToken = process.env.MP_ACCESS_TOKEN;
if (!accessToken) {
  throw new Error("Missing MP_ACCESS_TOKEN environment variable");
}
const mpClient = new MercadoPagoConfig({ accessToken });

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json().catch(() => null)) as { order_id?: string } | null;
  const orderId = body?.order_id;
  if (!orderId) {
    return NextResponse.json({ error: "Falta el id del pedido." }, { status: 400 });
  }

  const supabase = getServiceClient();

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();

  if (fetchError || !order) {
    return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  }

  if (order.user_id !== auth.userId) {
    return NextResponse.json({ error: "Este pedido no te pertenece." }, { status: 403 });
  }

  const cancellable = ["pending", "in_process", "approved"];
  if (!cancellable.includes(order.status)) {
    return NextResponse.json(
      { error: "Este pedido ya no se puede cancelar." },
      { status: 409 }
    );
  }

  const paymentId = order.payment_id ? Number(order.payment_id) : null;

  try {
    // Cancelar el pago en MercadoPago (o reembolsarlo si ya fue aprobado).
    if (order.status === "approved") {
      if (!paymentId) {
        return NextResponse.json(
          { error: "No encontramos el pago para reembolsar." },
          { status: 409 }
        );
      }
      await new PaymentRefund(mpClient).total({ payment_id: paymentId });
    } else if (paymentId) {
      await new Payment(mpClient).cancel({ id: paymentId });
    }

    const nextStatus = order.status === "approved" ? "refunded" : "cancelled";

    const { error: updateError } = await supabase
      .from("orders")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", order.id);

    if (updateError) {
      console.error("[orders/cancel] Update error:", updateError);
      return NextResponse.json({ error: "No se pudo actualizar el pedido." }, { status: 500 });
    }

    await recordOrderEvent(supabase, order.id, "status_changed", {
      fromStatus: order.status,
      toStatus: nextStatus,
      meta: { source: "customer_cancel" },
    });

    // Devolver los puntos que el cliente canjeó.
    if (order.user_id && Number(order.points_redeemed ?? 0) > 0) {
      await restoreRedeemedPoints(supabase, order.user_id, order.id, Number(order.points_redeemed));
    }

    // Notificación de cancelación/reembolso al cliente (deduplicada).
    const cancelType = nextStatus === "refunded" ? "refunded" : "cancelled";
    if (!(await hasEmailBeenSent(supabase, order.id, cancelType))) {
      const result = await sendOrderEmail(
        { ...order, status: nextStatus } as Order,
        cancelType
      );
      if (result.sent) {
        await markEmailSent(supabase, order.id, cancelType);
      }
    }

    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (error) {
    console.error("[orders/cancel] MercadoPago error:", error);
    return NextResponse.json(
      { error: "No se pudo cancelar el pedido en Mercado Pago. Intenta más tarde." },
      { status: 500 }
    );
  }
}