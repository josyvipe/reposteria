import { NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { createClient } from "@supabase/supabase-js";

const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.type === "payment") {
      const paymentId = body.data?.id;
      if (!paymentId) {
        return NextResponse.json({ error: "Missing payment id" }, { status: 400 });
      }

      const payment = await new Payment(mpClient).get({ id: paymentId });

      const statusMap: Record<string, string> = {
        approved: "approved",
        rejected: "rejected",
        cancelled: "cancelled",
        refunded: "refunded",
        charged_back: "chargeback",
        in_process: "in_process",
        pending: "pending",
      };

      const mappedStatus = statusMap[payment.status ?? ""] ?? "unknown";

      const preferenceId = (payment as any).preference_id;
      if (!preferenceId) {
        return NextResponse.json({ error: "Missing preference_id in payment" }, { status: 400 });
      }

      await supabase
        .from("orders")
        .update({
          payment_id: String(paymentId),
          status: mappedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("preference_id", preferenceId);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
