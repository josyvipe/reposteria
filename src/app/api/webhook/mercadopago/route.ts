import { NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";
import {
  recordOrderEvent,
  hasEmailBeenSent,
  markEmailSent,
} from "@/lib/order-events";
import { sendOrderEmail, type OrderEmailType } from "@/lib/email";
import type { Order } from "@/lib/types";

const accessToken = process.env.MP_ACCESS_TOKEN;
if (!accessToken) {
  throw new Error("Missing MP_ACCESS_TOKEN environment variable");
}
const mpClient = new MercadoPagoConfig({ accessToken });

const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceRoleKey) {
  throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable");
}
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!supabaseUrl) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable");
}
const supabase = createClient(supabaseUrl, serviceRoleKey);

const webhookSecret = process.env.MP_WEBHOOK_SECRET;

const statusMap: Record<string, string> = {
  approved: "approved",
  rejected: "rejected",
  cancelled: "cancelled",
  refunded: "refunded",
  charged_back: "chargeback",
  in_process: "in_process",
  pending: "pending",
};

function verifySignature(
  rawBody: string,
  signatureHeader: string | null,
  dataId: string,
  requestUri: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;

  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, part) => {
    const idx = part.indexOf("=");
    if (idx !== -1) {
      acc[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
    }
    return acc;
  }, {});

  const ts = parts["ts"];
  const signature = parts["v2"];
  if (!ts || !signature) return false;

  const template = `${dataId}|${ts}|${requestUri}|${rawBody}`;
  const hmac = crypto.createHmac("sha256", webhookSecret);
  hmac.update(template);
  const expected = hmac.digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const body = JSON.parse(rawBody);

    if (body.type === "payment") {
      const paymentId = body.data?.id;
      if (!paymentId) {
        return NextResponse.json({ error: "Missing payment id" }, { status: 400 });
      }

      if (webhookSecret) {
        const xSignature = request.headers.get("x-signature");
        const verified = verifySignature(
          rawBody,
          xSignature,
          String(paymentId),
          "/api/webhook/mercadopago"
        );
        if (!verified) {
          console.warn("[webhook] Invalid signature, rejecting request");
          return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
        }
      }

      const payment = await new Payment(mpClient).get({ id: paymentId });

      const mappedStatus = statusMap[payment.status ?? ""] ?? "unknown";

      const preferenceId = (payment as { preference_id?: string }).preference_id;
      if (!preferenceId) {
        return NextResponse.json({ error: "Missing preference_id in payment" }, { status: 400 });
      }

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .select("*")
        .eq("preference_id", preferenceId)
        .maybeSingle();

      if (orderError) {
        console.error("[webhook] Error fetching order:", orderError);
      }

      const { error: updateError } = await supabase
        .from("orders")
        .update({
          payment_id: String(paymentId),
          status: mappedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("preference_id", preferenceId);

      if (updateError) {
        console.error("[webhook] Error updating order:", updateError);
      }

      if (order && order.status !== mappedStatus) {
        await recordOrderEvent(supabase, order.id, "status_changed", {
          fromStatus: order.status,
          toStatus: mappedStatus,
          meta: { source: "webhook", payment_id: String(paymentId) },
        });

        // Notificación por email según el estado reportado por Mercado Pago.
        const EMAIL_BY_MP_STATUS: Record<string, OrderEmailType> = {
          approved: "confirmed",
          cancelled: "cancelled",
          rejected: "rejected",
          refunded: "refunded",
        };
        const emailType = EMAIL_BY_MP_STATUS[mappedStatus];
        if (emailType && !(await hasEmailBeenSent(supabase, order.id, emailType))) {
          const result = await sendOrderEmail({ ...order, status: mappedStatus } as Order, emailType);
          if (result.sent) {
            await markEmailSent(supabase, order.id, emailType);
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
