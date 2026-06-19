# Mercado Pago Checkout Pro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate Mercado Pago Checkout Pro to process payments and save orders in Supabase.

**Architecture:** Next.js API routes create MP preferences and handle IPN webhooks. Orders persisted in Supabase. Frontend redirects to MP for payment.

**Tech Stack:** Next.js 16, TypeScript, Supabase, mercadopago SDK, Tailwind CSS v4

---

### Task 1: Install mercadopago dependency + Add environment variables

**Files:**
- Modify: `package.json` (via pnpm install)
- Modify: `.env.local`

- [ ] **Step 1: Install mercadopago**

```bash
pnpm add mercadopago
```

Run: `pnpm add mercadopago`
Expected: Package installed, `package.json` updated.

- [ ] **Step 2: Add MP env vars to .env.local**

Read `.env.local` first, then ensure these lines are present:

```
MP_ACCESS_TOKEN=TEST-xxxxxxxxxx
NEXT_PUBLIC_MP_PUBLIC_KEY=TEST-xxxxxxxxxx
```

---

### Task 2: Supabase — orders table migration

**Files:**
- Create: `supabase/20260618_add_orders.sql`

- [ ] **Step 1: Create migration file**

```sql
CREATE TABLE IF NOT EXISTS orders (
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

CREATE INDEX IF NOT EXISTS idx_orders_preference_id ON orders (preference_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Allow inserts from the API (service role)
CREATE POLICY "Enable inserts for service role" ON orders
  FOR INSERT WITH CHECK (true);

-- Allow reads for service role
CREATE POLICY "Enable reads for service role" ON orders
  FOR SELECT USING (true);

-- Allow updates for service role (webhook updates status)
CREATE POLICY "Enable updates for service role" ON orders
  FOR UPDATE USING (true);
```

- [ ] **Step 2: Commit**

```bash
git add supabase/20260618_add_orders.sql
git commit -m "feat: add orders table migration"
```

---

### Task 3: API Route — POST /api/checkout

**Files:**
- Create: `src/app/api/checkout/route.ts`

- [ ] **Step 1: Create the checkout API route**

```typescript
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

    const preference = await new Preference(mpClient).create({
      body: {
        items: items.map((i) => ({
          id: i.id,
          title: i.name,
          quantity: i.quantity,
          unit_price: i.unit_price,
          currency_id: "PEN",
        })),
        payer: customer?.email ? { email: customer.email } : undefined,
        back_urls: {
          success: `${siteUrl}/pago/success`,
          failure: `${siteUrl}/pago/cancel`,
          pending: `${siteUrl}/pago/success`,
        },
        auto_return: "approved",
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
```

**Note:** The `SUPABASE_SERVICE_ROLE_KEY` env var is needed. Add it to `.env.local` if not present.

---

### Task 4: API Route — POST /api/webhook/mercadopago

**Files:**
- Create: `src/app/api/webhook/mercadopago/route.ts`

- [ ] **Step 1: Create the webhook handler**

```typescript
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

      await supabase
        .from("orders")
        .update({
          payment_id: String(paymentId),
          status: mappedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("preference_id", payment.preference_id);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
```

---

### Task 5: CartSheet — Wire "Ir a Pagar" button

**Files:**
- Modify: `src/components/CartSheet.tsx`

- [ ] **Step 1: Update CartSheet to call /api/checkout**

Replace the `<Button className="w-full" size="lg">Ir a Pagar</Button>` with:

```tsx
import { useState } from "react";
// ... existing imports

// Inside CartSheet component, before the return:
const [checkingOut, setCheckingOut] = useState(false);

// Replace the button:
<Button
  className="w-full"
  size="lg"
  disabled={checkingOut}
  onClick={async () => {
    setCheckingOut(true);
    try {
      const cartItems = items.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        quantity: i.quantity,
        unit_price: i.product.price + i.addons.reduce((s, a) => s + a.price, 0),
      }));

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cartItems }),
      });

      if (!res.ok) throw new Error("Checkout failed");

      const data = await res.json();
      clearCart();
      window.location.href = data.init_point;
    } catch (err) {
      console.error(err);
      // Reset on error so user can retry
      setCheckingOut(false);
    }
  }}
>
  {checkingOut ? "Procesando..." : "Ir a Pagar"}
</Button>
```

---

### Task 6: Página /pago/success

**Files:**
- Create: `src/app/pago/success/page.tsx`

- [ ] **Step 1: Create success page**

```typescript
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pago Exitoso | Llau Dì",
  description: "Tu pago ha sido procesado exitosamente.",
};

export default function PagoSuccessPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
        <svg className="size-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
        ¡Pago Exitoso!
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Gracias por tu compra. Te enviaremos un correo con los detalles de tu pedido.
      </p>
      <Link
        href="/productos"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Seguir Comprando
      </Link>
    </div>
  );
}
```

---

### Task 7: Página /pago/cancel

**Files:**
- Create: `src/app/pago/cancel/page.tsx`

- [ ] **Step 1: Create cancel page**

```typescript
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pago Cancelado | Llau Dì",
  description: "El pago fue cancelado. Puedes intentar nuevamente.",
};

export default function PagoCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
        <svg className="size-8 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
        Pago Cancelado
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        El proceso de pago fue cancelado. Si lo deseas, puedes intentar nuevamente.
      </p>
      <Link
        href="/productos"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Volver a la Tienda
      </Link>
    </div>
  );
}
```

---

### Task 8: Update Sitemap

**Files:**
- Modify: `src/app/sitemap.ts`

- [ ] **Step 1: Add new routes to static entries**

Add after the existing `staticEntries`:

```typescript
const pagoEntries: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/pago/success`, lastModified: now, changeFrequency: "monthly", priority: 0.2 },
  { url: `${SITE_URL}/pago/cancel`, lastModified: now, changeFrequency: "monthly", priority: 0.1 },
];
```

Update return to:

```typescript
return [...staticEntries, ...legalEntries, ...pagoEntries, ...productEntries, ...categoryEntries];
```

---

### Task 9: Build & Verify

- [ ] **Step 1: TypeScript check**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 2: Build**

Run: `pnpm build`
Expected: Build succeeds

- [ ] **Step 3: Verify routes render**

Check that `/pago/success` and `/pago/cancel` are listed in the build output as static pages.
