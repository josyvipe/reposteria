import { NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { createClient } from "@supabase/supabase-js";

const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

interface CheckoutItem {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  description?: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, customer } = body as {
      items: CheckoutItem[];
      customer?: { name?: string; email?: string };
    };

    if (!items?.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const total = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const isLocal = siteUrl.includes("localhost");

    const preference = await new Preference(mpClient).create({
      body: {
        items: items.map((i) => ({
          id: i.id,
          title: i.name,
          quantity: i.quantity,
          unit_price: i.unit_price,
          currency_id: "PEN",
        })),
        payer: customer?.email ? { email: customer.email } : {},
        back_urls: {
          success: `${siteUrl}/pago/success`,
          failure: `${siteUrl}/pago/cancel`,
          pending: `${siteUrl}/pago/success`,
        },
        ...(isLocal ? {} : { auto_return: "approved" }),
        notification_url: `${siteUrl}/api/webhook/mercadopago`,
      },
    });

    const { error: dbError } = await supabase.from("orders").insert({
      preference_id: preference.id,
      status: "pending",
      items,
      customer: customer ?? null,
      total,
    });

    if (dbError) {
      console.error("Failed to save order:", dbError);
    }

    return NextResponse.json({ init_point: preference.init_point });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 });
  }
}
