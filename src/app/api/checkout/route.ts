import { NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { createClient } from "@supabase/supabase-js";
import {
  DELIVERY_FEE,
  isDeliveryDistrict,
  type DeliveryType,
} from "@/lib/delivery";
import { recordOrderEvent } from "@/lib/order-events";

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
    const { items, customer, user_id, delivery_type, delivery_district, delivery_address } = body as {
      items: CheckoutItem[];
      customer?: { name?: string; email?: string };
      user_id?: string | null;
      delivery_type?: string;
      delivery_district?: string | null;
      delivery_address?: string | null;
    };

    if (!items?.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (!items.every(
      (i) =>
        typeof i.id === "string" &&
        typeof i.name === "string" &&
        Number.isInteger(i.quantity) &&
        i.quantity > 0 &&
        i.quantity <= 99 &&
        typeof i.unit_price === "number" &&
        i.unit_price > 0
    )) {
      return NextResponse.json({ error: "Invalid item data" }, { status: 400 });
    }

    if (delivery_type !== "pickup" && delivery_type !== "delivery") {
      return NextResponse.json(
        { error: "Selecciona un método de entrega válido." },
        { status: 400 }
      );
    }

    // Validación de stock contra la base de datos (los ids provienen del cliente).
    const productIds = items.map((item) => item.id);
    const { data: stockRows, error: stockError } = await supabase
      .from("products")
      .select("id, name, stock")
      .in("id", productIds);

    if (stockError) {
      console.error("Stock check error:", stockError);
      return NextResponse.json({ error: "No se pudo verificar el stock." }, { status: 500 });
    }

    const stockById = new Map(stockRows?.map((row) => [row.id, row]) ?? []);
    for (const item of items) {
      const product = stockById.get(item.id);
      if (!product) {
        return NextResponse.json(
          { error: "Uno de los productos del carrito ya no está disponible." },
          { status: 400 }
        );
      }
      if (typeof product.stock === "number" && item.quantity > product.stock) {
        return NextResponse.json(
          {
            error:
              product.stock <= 0
                ? `"${product.name}" está agotado. Retíralo del carrito para continuar.`
                : `Solo quedan ${product.stock} unidades de "${product.name}". Ajusta la cantidad.`,
          },
          { status: 409 }
        );
      }
    }

    const deliveryType: DeliveryType = delivery_type;
    const normalizedAddress = delivery_address?.trim() ?? "";

    if (
      deliveryType === "delivery" &&
      (!isDeliveryDistrict(delivery_district) ||
        normalizedAddress.length < 5 ||
        normalizedAddress.length > 200)
    ) {
      return NextResponse.json(
        {
          error:
            "El delivery solo está disponible en Abancay y Tamburco. Ingresa una dirección válida.",
        },
        { status: 400 }
      );
    }

    const deliveryCost = deliveryType === "delivery" ? DELIVERY_FEE : 0;
    const productTotal = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
    const total = productTotal + deliveryCost;
    const paymentItems =
      deliveryType === "delivery"
        ? [
            ...items,
            {
              id: "delivery-abancay",
              name: `Delivery a ${delivery_district}`,
              quantity: 1,
              unit_price: DELIVERY_FEE,
            },
          ]
        : items;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const isLocal = siteUrl.includes("localhost");

    const preference = await new Preference(mpClient).create({
      body: {
        items: paymentItems.map((i) => ({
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

    const { data: insertedOrder, error: dbError } = await supabase.from("orders").insert({
      preference_id: preference.id,
      status: "pending",
      items,
      customer: customer ?? null,
      total,
      user_id: user_id ?? null,
      delivery_type: deliveryType,
      delivery_district: deliveryType === "delivery" ? delivery_district : null,
      delivery_address: deliveryType === "delivery" ? normalizedAddress : null,
      delivery_cost: deliveryCost,
    }).select("id").single();

    if (dbError) {
      console.error("Failed to save order:", dbError);
    } else if (insertedOrder) {
      await recordOrderEvent(supabase, insertedOrder.id, "created", {
        fromStatus: null,
        toStatus: "pending",
      });
    }

    return NextResponse.json({ init_point: preference.init_point });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 });
  }
}
