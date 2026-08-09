import { Resend } from "resend";
import { optionalEnv } from "./server-env";
import type { Order } from "./types";
import { ORDER_STATUSES } from "./order-status";
import { formatCurrency } from "./format";

export type OrderEmailType = "confirmed" | "ready" | "on_way" | "delivered";

interface ResendClient {
  emails: {
    send: (opts: {
      from: string;
      to: string[];
      subject: string;
      html: string;
      text: string;
    }) => Promise<unknown>;
  };
}

let resendClient: ResendClient | null | undefined;

function getResend(): ResendClient | null {
  if (resendClient === undefined) {
    const apiKey = optionalEnv("RESEND_API_KEY");
    resendClient = apiKey ? (new Resend(apiKey) as unknown as ResendClient) : null;
  }
  return resendClient;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const EMAIL_META: Record<
  OrderEmailType,
  { icon: string; title: string; subject: string; intro: string }
> = {
  confirmed: {
    icon: "✅",
    title: "Pedido confirmado",
    subject: "Tu pedido en Llau Dì fue confirmado",
    intro:
      "Recibimos tu pago correctamente y tu pedido ya está confirmado. Lo preparamos con mucho gusto.",
  },
  ready: {
    icon: "🛍️",
    title: "Listo para recoger",
    subject: "Tu pedido en Llau Dì está listo",
    intro:
      "Tu pedido está listo. Puedes pasar a recogerlo en nuestro local de Abancay en el horario que te convenga.",
  },
  on_way: {
    icon: "🛵",
    title: "Envío en camino",
    subject: "Tu pedido en Llau Dì va en camino",
    intro: "Tu pedido está en ruta. Nuestro repartidor te lo llevará muy pronto a casa.",
  },
  delivered: {
    icon: "🎉",
    title: "Pedido entregado",
    subject: "Tu pedido en Llau Dì fue entregado",
    intro:
      "Tu pedido fue entregado. ¡Gracias por confiar en Llau Dì! Esperamos que lo disfrutes tanto como nosotros lo preparamos.",
  },
};

function buildOrderEmail(order: Order, type: OrderEmailType) {
  const meta = EMAIL_META[type];
  const fullName = order.customer?.name?.trim() || "cliente";

  const rows = (order.items ?? [])
    .map((item) => {
      const lineTotal = Number(item.unit_price) * Number(item.quantity);
      return `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #f3e3d5;">${escapeHtml(
          item.name
        )} × ${escapeHtml(item.quantity)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #f1e3d5;text-align:right;white-space:nowrap;">${formatCurrency(
          lineTotal
        )}</td>
      </tr>`;
    })
    .join("");

  const deliveryLabel =
    order.delivery_type === "delivery" ? "Envío a domicilio" : "Recojo en local";
  const deliveryDetail =
    order.delivery_type === "delivery"
      ? `${escapeHtml(order.delivery_address ?? "")} · ${escapeHtml(
          order.delivery_district ?? ""
        )}`
      : "Recojo en nuestro local de Abancay";

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#faf6f1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
    <div style="background:#743718;border-radius:16px 16px 0 0;padding:20px 24px;color:#fff;">
      <p style="margin:0;font-size:13px;letter-spacing:2px;color:#f3d9c2;">LLAU DÌ</p>
      <h1 style="margin:6px 0 0;font-size:20px;">${meta.icon} ${escapeHtml(meta.title)}</h1>
    </div>
    <div style="background:#fff;border:1px solid #f0e6da;border-top:none;border-radius:0 0 16px 16px;padding:24px;">
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#3a2a1c;">Hola <strong>${escapeHtml(
        fullName
      )}</strong>,</p>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#3a2a1c;">${escapeHtml(
        meta.intro
      )}</p>

      <p style="margin:0 0 8px;font-size:12px;letter-spacing:1px;color:#9a7b61;text-transform:uppercase;">Detalle de tu pedido</p>
      <div style="border:1px solid #f0e6da;border-radius:12px;padding:4px 16px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#3c2a1c;">
          ${rows}
        </table>
        <p style="margin:12px 0 0;text-align:right;font-size:16px;font-weight:700;color:#8a421d;">
          Total: ${escapeHtml(formatCurrency(Number(order.total ?? 0)))}
        </p>
        <p style="margin:14px 0 0;border-top:1px dashed #f0e6da;padding-top:12px;font-size:13px;color:#5c473a;">
          <strong>${escapeHtml(deliveryLabel)}:</strong><br />
          ${deliveryDetail}
        </p>
      </div>

      <div style="margin-top:24px;padding:14px 16px;background:#faf3ea;border-radius:12px;font-size:13px;color:#5c473a;line-height:1.5;">
        <p style="margin:0;"><span style="font-weight:600;color:#3c2a1c;">Pedido #:</span> ${escapeHtml(
          order.id.slice(0, 8).toUpperCase()
        )}</p>
        <p style="margin:8px 0 0;"><span style="font-weight:600;color:#3c2a1c;">Estado:</span> ${
          ORDER_STATUSES[order.status]?.label ?? order.status
        }</p>
        <p style="margin:8px 0 0;font-size:12px;color:#9a7b61;">¿Tienes dudas? Contáctanos respondiendo a este mensaje o búscanos en redes como Llau Dì.</p>
      </div>
    </div>
  </div>
</body>
</html>`;

  const text = [
    `${meta.title} — Llau Dì`,
    "",
    `Hola ${fullName},`,
    meta.intro,
    "",
    `Pedido #: ${order.id.slice(0, 8).toUpperCase()}`,
    ...(order.items ?? []).map(
      (i) =>
        `- ${i.quantity} × ${i.name} = ${formatCurrency(
          Number(i.unit_price) * Number(i.quantity)
        )}`
    ),
    `Total: ${formatCurrency(Number(order.total ?? 0))}`,
    `Entrega: ${deliveryLabel}${
      order.delivery_type === "delivery"
        ? ` — ${order.delivery_address}, ${order.delivery_district}`
        : ""
    }`,
    "",
    "Llau Dì · Postres y desayunos en Abancay",
  ].join("\n");

  return { html, text, subject: meta.subject };
}

export interface EmailSendResult {
  sent: boolean;
  reason?: string;
}

/**
 * Envía un correo de estado de pedido al cliente. No lanza excepciones:
 * si falta la API key o falla el envío, lo registra y devuelve `sent: false`.
 */
export async function sendOrderEmail(
  order: Order,
  type: OrderEmailType,
  log: (msg: string) => void = console.warn
): Promise<EmailSendResult> {
  const client = getResend();
  const to = order.customer?.email?.trim();
  if (!to) return { sent: false, reason: "Cliente sin email" };
  if (!client) return { sent: false, reason: "RESEND_API_KEY no configurada" };

  const payload = buildOrderEmail(order, type);

  try {
    await client.emails.send({
      from: optionalEnv("EMAIL_FROM") ?? "Llau Dì <pedidos@llau-di.pe>",
      to: [to],
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });
    return { sent: true };
  } catch (error) {
    log(
      `[email] Error enviando "${type}" a ${to}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
    return { sent: false, reason: "Error al enviar" };
  }
}