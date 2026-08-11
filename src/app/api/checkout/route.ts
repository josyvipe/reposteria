import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { createClient } from "@supabase/supabase-js";
import {
  DELIVERY_FEE,
  isDeliveryDistrict,
  type DeliveryType,
} from "@/lib/delivery";
import { recordOrderEvent, markEmailSent } from "@/lib/order-events";
import { sendOrderEmail } from "@/lib/email";
import { validateCoupon } from "@/lib/coupons";
import { redeemPoints } from "@/lib/points";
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

interface CheckoutItem {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  description?: string;
}

/**
 * Descuenta un monto de los items de producto (no del delivery),
 * reduciendo los precios unitarios de forma proporcional para que
 * la suma coincida exactamente con el total final.
 */
function applyDiscountToItems(
  items: CheckoutItem[],
  discount: number
): CheckoutItem[] {
  if (discount <= 0) return items;
  const result = items.map((item) => ({ ...item }));
  let remaining = Math.round(discount * 100) / 100;
  for (const item of result) {
    if (remaining <= 0) break;
    const lineTotal = item.unit_price * item.quantity;
    const take = Math.min(remaining, lineTotal);
    const adjustedLine = Math.round((lineTotal - take) * 100) / 100;
    item.unit_price = Math.max(0, Math.round((adjustedLine / Math.max(1, item.quantity)) * 100) / 100);
    remaining = Math.round((remaining - take) * 100) / 100;
  }
  return result;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      items,
      customer,
      user_id,
      delivery_type,
      delivery_district,
      delivery_address,
      coupon_code,
      points_to_redeem,
    } = body as {
      items: CheckoutItem[];
      customer?: { name?: string; email?: string };
      user_id?: string | null;
      delivery_type?: string;
      delivery_district?: string | null;
      delivery_address?: string | null;
      coupon_code?: string | null;
      points_to_redeem?: number | null;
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

    // ---- Cupón de descuento (server-side) ----
    let coupon: { id: string; code: string } | null = null;
    let couponDiscount = 0;
    if (coupon_code?.trim()) {
      const validation = await validateCoupon(supabase, coupon_code, productTotal, user_id ?? null);
      if ("error" in validation) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      coupon = { id: validation.coupon.id, code: validation.coupon.code };
      couponDiscount = validation.discount;
    }

    // ---- Puntos de fidelidad (server-side) ----
    let pointsRedeemed = 0;
    let pointsDiscount = 0;
    const requestedPoints = Number.isFinite(points_to_redeem) ? Number(points_to_redeem) : 0;
    if (user_id && requestedPoints > 0) {
      const maxAllowedSoles = Math.max(0, productTotal - couponDiscount);
      const redemption = await redeemPoints(supabase, user_id, requestedPoints, maxAllowedSoles);
      if (redemption.error) {
        return NextResponse.json({ error: redemption.error }, { status: 400 });
      }
      pointsRedeemed = redemption.points;
      pointsDiscount = redemption.discount;
    }

    const totalDiscount = Math.round((couponDiscount + pointsDiscount) * 100) / 100;
    const discountedItems = applyDiscountToItems(items, totalDiscount);
    const discountedTotal = discountedItems.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
    const total = Math.round((discountedTotal + deliveryCost) * 100) / 100;

    const orderId = randomUUID();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const isLocal = siteUrl.includes("localhost");

    const preference = await new Preference(mpClient).create({
      body: {
        items: [
          ...discountedItems.map((i) => ({
            id: i.id,
            title: i.name,
            quantity: i.quantity,
            unit_price: Math.round(i.unit_price * 100) / 100,
            currency_id: "PEN",
          })),
          ...(deliveryType === "delivery"
            ? [
                {
                  id: "delivery-abancay",
                  title: `Delivery a ${delivery_district}`,
                  quantity: 1,
                  unit_price: DELIVERY_FEE,
                  currency_id: "PEN",
                },
              ]
            : []),
        ],
        payer: customer?.email ? { email: customer.email } : {},
        external_reference: orderId,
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
      id: orderId,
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
      coupon_id: coupon?.id ?? null,
      coupon_code: coupon?.code ?? null,
      coupon_discount: couponDiscount,
      points_redeemed: pointsRedeemed,
      points_discount: pointsDiscount,
    }).select("id").single();

    if (dbError) {
      console.error("Failed to save order:", dbError);
    } else if (insertedOrder) {
      // Descontamos el cupón del contador de usos (se cuenta desde la creación).
      if (coupon) {
        const { error: useError } = await supabase.rpc("increment_coupon_usage", {
          p_coupon_id: coupon.id,
        });
        if (useError) {
          console.warn("[checkout] No se pudo incrementar el uso del cupón:", useError.message);
        }
      }
      await recordOrderEvent(supabase, insertedOrder.id, "created", {
        fromStatus: null,
        toStatus: "pending",
      });

      // Notificación inicial: el pedido quedó "en cola" mientras se confirma el pago.
      const placedOrder: Order = {
        id: insertedOrder.id,
        customer: customer ?? null,
        items,
        total,
        status: "pending",
        delivery_type: deliveryType,
        delivery_district: deliveryType === "delivery" ? delivery_district : null,
        delivery_address: deliveryType === "delivery" ? normalizedAddress : null,
        delivery_cost: deliveryCost,
        coupon_code: coupon?.code ?? null,
        coupon_discount: couponDiscount,
        points_discount: pointsDiscount,
      } as Order;
      const placedResult = await sendOrderEmail(placedOrder, "placed");
      if (placedResult.sent) {
        await markEmailSent(supabase, insertedOrder.id, "placed");
      }
    }

    return NextResponse.json({ init_point: preference.init_point });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 });
  }
}