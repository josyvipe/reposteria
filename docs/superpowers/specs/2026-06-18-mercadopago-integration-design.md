# Diseño: Integración Mercado Pago Checkout Pro

## Resumen

Integrar Mercado Pago Checkout Pro como pasarela de pago en el ecommerce Llau Dì. El flujo redirige al usuario a Mercado Pago para pagar y guarda las órdenes en Supabase vía webhook IPN.

## Rutas nuevas

| Ruta | Tipo | Propósito |
|---|---|---|
| `POST /api/checkout` | API Route | Crea preferencia MP, guarda orden en Supabase, devuelve `init_point` |
| `POST /api/webhook/mercadopago` | API Route | IPN: recibe notificaciones de MP, actualiza estado de orden |
| `/pago/success` | Server Component | Confirmación de pago exitoso (lee query params de MP) |
| `/pago/cancel` | Server Component | Mensaje de pago cancelado |

## Variables de Entorno

```
# .env.local
MP_ACCESS_TOKEN=TEST-xxxxx
NEXT_PUBLIC_MP_PUBLIC_KEY=TEST-xxxxx
NEXT_PUBLIC_SITE_URL=https://llau-di.pe
```

## Supabase — Migración `orders`

```sql
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  preference_id text NOT NULL,
  payment_id text,
  status text NOT NULL DEFAULT 'pending',
  items jsonb NOT NULL,
  customer jsonb,
  total numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_preference_id ON orders (preference_id);
CREATE INDEX idx_orders_status ON orders (status);
```

## Dependencias

- `mercadopago` (SDK Node.js para crear preferencias y verificar webhooks)

## Flujo Detallado

### 1. Usuario hace clic en "Ir a Pagar"

```
CartSheet.tsx
  ↓
fetch POST /api/checkout body: { items, total }
  ↓
API Route:
  - Crea preferencia en MP (items, back_urls, notification_url)
  - Inserta orden en Supabase con status "pending"
  - Responde: { init_point: "https://www.mercadopago.pe/..." }
  ↓
CartSheet:
  - Limpia carrito
  - window.location.href = init_point
```

### 2. Usuario paga (o cancela) en Mercado Pago

```
MP Checkout Pro
  ↓ pago exitoso
Redirige a /pago/success?collection_id=xxx&status=approved
  ↓ pago cancelado
Redirige a /pago/cancel
```

### 3. IPN / Webhook (notificación asincrónica)

```
Mercado Pago
  ↓ POST /api/webhook/mercadopago (type: payment, data.id: payment_id)
API Route:
  - Consulta payment_id a MP API
  - Actualiza status y payment_id en Supabase
```

## Archivos a Modificar

- `src/components/CartSheet.tsx` — "Ir a Pagar" llama API y redirige
- `src/app/sitemap.ts` — agregar /pago/success, /pago/cancel

## Archivos a Crear

1. `src/app/api/checkout/route.ts` — POST handler
2. `src/app/api/webhook/mercadopago/route.ts` — POST handler
3. `src/app/pago/success/page.tsx`
4. `src/app/pago/cancel/page.tsx`
5. `supabase/migrations/XXXXX_add_orders.sql`

## No incluido (fuera de alcance para esta iteración)

- Autenticación de usuarios
- Historial de órdenes visible para el usuario
- Panel de administración de órdenes
- Banner de cookies (pendiente de iteración anterior)
