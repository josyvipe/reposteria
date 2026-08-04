# Authentication Implementation Plan — Llau Dí

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add email+password and Google authentication, user profile, and order history to the Llau Dí e-commerce app.

**Architecture:** Supabase Auth for authentication, new `profiles` table for user data, AuthContext for client-side session management, protected routes for profile and orders.

**Tech Stack:** Supabase Auth, Supabase JS client, Next.js App Router, React Context, shadcn/ui components, sonner for toasts.

---

## File Structure

| File | Action | Purpose |
|------|--------|---------|
| `supabase/migrations/20260712_add_profiles.sql` | Create | profiles table + RLS policies |
| `lib/types.ts` | Modify | Add Profile type |
| `context/AuthContext.tsx` | Create | Auth state + methods |
| `app/layout.tsx` | Modify | Wrap with AuthProvider |
| `app/auth/page.tsx` | Create | Login/register page |
| `components/Navbar.tsx` | Modify | Auth UI in navbar |
| `app/perfil/page.tsx` | Create | Profile page |
| `app/pedidos/page.tsx` | Create | Order history page |
| `components/CartSheet.tsx` | Modify | Pass user_id on checkout |
| `app/api/checkout/route.ts` | Modify | Accept optional user_id |

---

### Task 1: Database migration — profiles table

**Files:**
- Create: `supabase/migrations/20260712_add_profiles.sql`

- [ ] **Step 1: Create migration file**

```sql
-- ============================================================
-- MIGRATION: Add profiles table for user authentication
-- ============================================================

-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 3. Policies
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id);
```

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260712_add_profiles.sql
git commit -m "feat: add profiles table migration"
```

---

### Task 2: Add Profile type to types.ts

**Files:**
- Modify: `lib/types.ts`

- [ ] **Step 1: Add Profile interface at the end of the file**

Read `lib/types.ts` first, then append:

```typescript
export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/types.ts
git commit -m "feat: add Profile type"
```

---

### Task 3: Create AuthContext

**Files:**
- Create: `context/AuthContext.tsx`

- [ ] **Step 1: Create the AuthContext file**

```tsx
"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { createClient, type User, type Session } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { error: error.message } : {};
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: error.message };

    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        full_name: fullName,
      });
    }
    return {};
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    });
    return error ? { error: error.message } : {};
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/context/AuthContext.tsx
git commit -m "feat: add AuthContext with email/password and Google auth"
```

---

### Task 4: Wrap layout with AuthProvider

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Add AuthProvider import and wrap children**

Read `app/layout.tsx` first, then make these changes:

1. Add import: `import { AuthProvider } from "@/context/AuthContext";`
2. Wrap `<CartProvider>` contents — place `<AuthProvider>` inside `<CartProvider>`, wrapping `<Navbar />`, `<main>`, `<Footer />`, and `<Toaster />`

The body should become:
```tsx
<CartProvider>
  <AuthProvider>
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
    <Toaster position="top-right" richColors offset={80} />
  </AuthProvider>
</CartProvider>
```

- [ ] **Step 3: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat: wrap app with AuthProvider"
```

---

### Task 5: Create Login/Register page

**Files:**
- Create: `app/auth/page.tsx`

- [ ] **Step 1: Create the auth page**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

export default function AuthPage() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);

    const result = mode === "login"
      ? await signIn(email, password)
      : await signUp(email, password, fullName);

    if (result.error) {
      toast.error(result.error);
      setPending(false);
      return;
    }

    toast.success(mode === "login" ? "¡Bienvenido!" : "Cuenta creada. Revisa tu email para confirmar.");
    router.push("/");
  };

  const handleGoogle = async () => {
    const { error } = await signInWithGoogle();
    if (error) toast.error(error);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-24 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground text-center">
        {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
      </h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        {mode === "login"
          ? "Accede a tu cuenta para ver tus pedidos"
          : "Crea una cuenta para comenzar a comprar"}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="fullName" className="sr-only">Nombre completo</label>
            <Input
              id="fullName"
              type="text"
              placeholder="Nombre completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="sr-only">Email</label>
          <Input
            id="email"
            type="email"
            placeholder="tu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="sr-only">Contraseña</label>
          <Input
            id="password"
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? "Procesando..." : mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="flex-1 border-t border-border/40" />
        <span className="text-xs text-muted-foreground">o</span>
        <div className="flex-1 border-t border-border/40" />
      </div>

      <Button variant="outline" className="w-full" size="lg" onClick={handleGoogle}>
        Continuar con Google
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {mode === "login" ? (
          <>
            ¿No tienes cuenta?{" "}
            <button type="button" onClick={() => setMode("register")} className="font-medium text-primary hover:text-primary/80">
              Créala aquí
            </button>
          </>
        ) : (
          <>
            ¿Ya tienes cuenta?{" "}
            <button type="button" onClick={() => setMode("login")} className="font-medium text-primary hover:text-primary/80">
              Inicia sesión
            </button>
          </>
        )}
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/auth/page.tsx
git commit -m "feat: add login/register page with email and Google auth"
```

---

### Task 6: Update Navbar with auth UI

**Files:**
- Modify: `components/Navbar.tsx`

- [ ] **Step 1: Read the current Navbar.tsx, then apply these changes:**

1. Add imports: `import { useAuth } from "@/context/AuthContext";`
2. Inside the component, add: `const { user, loading, signOut } = useAuth();`
3. Replace the cart section in the header — after the `</nav>` closing tag and before `<div className="flex items-center gap-3">`, add the auth UI.

The full navbar changes:

```tsx
// After the existing nav element (the desktop nav), add auth links inside the <div className="flex items-center gap-3">:

<div className="flex items-center gap-3">
  {!loading && (
    user ? (
      <div className="relative group">
        <button type="button" className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
            {(user.user_metadata?.full_name ?? user.email ?? "?")[0].toUpperCase()}
          </div>
          <span className="hidden sm:inline">{user.user_metadata?.full_name ?? user.email}</span>
        </button>
        <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-border/40 bg-background/95 backdrop-blur-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-lg">
          <div className="py-2">
            <Link href="/perfil" className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              Mi Perfil
            </Link>
            <Link href="/pedidos" className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              Mis Pedidos
            </Link>
            <div className="my-1 border-t border-border/40" />
            <button
              type="button"
              onClick={() => signOut()}
              className="block w-full px-4 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    ) : (
      <Link href="/auth" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        Iniciar Sesión
      </Link>
    )
  )}

  {/* Cart Sheet — keep existing code */}
  <Sheet>
    ...
  </Sheet>
```

- [ ] **Step 2: Add mobile auth links**

Inside the mobile nav (the `{mobileOpen && (...)}` block), add after the legal links:

```tsx
{!loading && !user && (
  <Link
    href="/auth"
    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
    onClick={() => setMobileOpen(false)}
  >
    Iniciar Sesión
  </Link>
)}
{!loading && user && (
  <>
    <Link href="/perfil" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileOpen(false)}>
      Mi Perfil
    </Link>
    <Link href="/pedidos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileOpen(false)}>
      Mis Pedidos
    </Link>
    <button type="button" onClick={() => { signOut(); setMobileOpen(false); }} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground text-left">
      Cerrar Sesión
    </button>
  </>
)}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Navbar.tsx
git commit -m "feat: add auth UI to navbar"
```

---

### Task 7: Create Profile page

**Files:**
- Create: `app/perfil/page.tsx`

- [ ] **Step 1: Create the profile page**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@supabase/supabase-js";
import type { Profile } from "@/lib/types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function PerfilPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setProfile(data);
          setPhone(data.phone ?? "");
          setAddress(data.address ?? "");
        }
      });
  }, [user]);

  if (loading || !user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, phone, address }, { onConflict: "id" });
    if (error) {
      toast.error("Error al guardar: " + error.message);
    } else {
      toast.success("Perfil actualizado");
    }
    setSaving(false);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
        Mi Perfil
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Gestiona tu información de contacto
      </p>

      <form onSubmit={handleSave} className="mt-8 space-y-6">
        <div>
          <label className="text-sm font-medium text-foreground">Nombre</label>
          <Input className="mt-1" value={user.user_metadata?.full_name ?? ""} disabled />
          <p className="mt-1 text-xs text-muted-foreground">El nombre se gestiona desde tu cuenta</p>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Email</label>
          <Input className="mt-1" value={user.email ?? ""} disabled />
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-medium text-foreground">Teléfono</label>
          <Input id="phone" className="mt-1" placeholder="999 999 999" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div>
          <label htmlFor="address" className="text-sm font-medium text-foreground">Dirección</label>
          <Input id="address" className="mt-1" placeholder="Av. Ejemplo 123, Lima" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={saving}>
          {saving ? "Guardando..." : "Guardar Cambios"}
        </Button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/perfil/page.tsx
git commit -m "feat: add profile page"
```

---

### Task 8: Create Order History page

**Files:**
- Create: `app/pedidos/page.tsx`

- [ ] **Step 1: Create the orders page**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { useAuth } from "@/context/AuthContext";
import { ShoppingBag } from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Order {
  id: string;
  status: string;
  total: number;
  items: { name: string; quantity: number; unit_price: number }[];
  created_at: string;
}

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendiente", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  approved: { label: "Aprobado", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  rejected: { label: "Rechazado", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  cancelled: { label: "Cancelado", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  refunded: { label: "Reembolsado", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
};

export default function PedidosPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? []);
        setLoadingOrders(false);
      });
  }, [user]);

  if (loading || !user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
        Mis Pedidos
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Historial de tus compras
      </p>

      {loadingOrders ? (
        <p className="mt-8 text-center text-muted-foreground">Cargando pedidos...</p>
      ) : orders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="size-7 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Aún no tienes pedidos</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const status = statusLabels[order.status] ?? { label: order.status, color: "bg-gray-100 text-gray-800" };
            return (
              <div key={order.id} className="rounded-xl border border-border/50 bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString("es-PE", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {(order.items ?? []).map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                    <p className="mt-1 font-heading text-lg font-bold text-primary">
                      S/.{(order.total ?? 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/pedidos/page.tsx
git commit -m "feat: add order history page"
```

---

### Task 9: Update checkout to include user_id

**Files:**
- Modify: `components/CartSheet.tsx`
- Modify: `app/api/checkout/route.ts`

- [ ] **Step 1: Update CartSheet.tsx to pass user_id**

Read `components/CartSheet.tsx` first. Add import at top:
```tsx
import { useAuth } from "@/context/AuthContext";
```

Inside `CartSheet` component, add:
```tsx
const { user } = useAuth();
```

In the checkout `onClick` handler, add `user_id` to the body:
```tsx
body: JSON.stringify({ items: cartItems, user_id: user?.id ?? null }),
```

- [ ] **Step 2: Update checkout route to accept user_id**

Read `app/api/checkout/route.ts` first. In the type definition, add:
```tsx
const { items, customer, user_id } = body as {
  items: CheckoutItem[];
  customer?: { name?: string; email?: string };
  user_id?: string | null;
};
```

In the insert statement, add `user_id`:
```tsx
const { error: dbError } = await supabase.from("orders").insert({
  preference_id: preference.id,
  status: "pending",
  items,
  customer: customer ?? null,
  total,
  user_id: user_id ?? null,
});
```

- [ ] **Step 3: Commit**

```bash
git add src/components/CartSheet.tsx src/app/api/checkout/route.ts
git commit -m "feat: pass user_id to checkout orders"
```

---

### Task 10: Update RLS policies

**Files:**
- Modify: `supabase/rls-policies.sql`

- [ ] **Step 1: Add orders RLS for authenticated users**

Read `supabase/rls-policies.sql` first. Add at the end:

```sql
-- 5. Pedidos: los usuarios solo ven sus propios pedidos
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own orders" ON orders;

CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
```

- [ ] **Step 2: Commit**

```bash
git add supabase/rls-policies.sql
git commit -m "feat: add orders RLS for authenticated users"
```

---

### Task 11: Build and verify

- [ ] **Step 1: Run lint**

```bash
pnpm lint
```

Expected: 0 errors, 0 warnings

- [ ] **Step 2: Run build**

```bash
pnpm build
```

Expected: Build succeeds with no errors

- [ ] **Step 3: Final commit if any fixes were needed**
