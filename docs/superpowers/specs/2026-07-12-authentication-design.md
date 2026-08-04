# Authentication Design — Llau Dí

## Overview

Add user authentication to the e-commerce app using Supabase Auth. Users can register/login with email+password or Google, view/edit their profile, and see order history.

## Methods

- Email + password (signup + login)
- Google OAuth
- Magic link: not included

## Architecture

### Auth Context (`context/AuthContext.tsx`)

- Wraps the app in `AuthProvider` (already inside `CartProvider` in layout)
- `useAuth()` hook exposes:
  - `user: User | null` — Supabase user object
  - `session: Session | null`
  - `signIn(email, password)` — email/password login
  - `signUp(email, password, fullName)` — register + create profile
  - `signInWithGoogle()` — redirect to Google OAuth
  - `signOut()` — clear session
  - `loading: boolean` — true while initial auth state loads
- Listens to `onAuthStateChange` to keep state in sync
- On first login (sign up), inserts a row into `profiles` with `full_name`

### Database: `profiles` table

```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);
```

### Pages

#### `/auth` — Login / Register

- Single page with tab toggle: "Iniciar Sesión" | "Crear Cuenta"
- Login form: email + password + submit + "¿No tienes cuenta? Créala aquí" link
- Register form: full name + email + password + submit + "¿Ya tienes cuenta? Inicia sesión" link
- Google button on both forms: "Continuar con Google"
- Uses `sonner` for error/success toasts
- Redirects to `/` on success

#### `/perfil` — Profile (protected)

- Redirects to `/auth` if not logged in
- Shows: full name (read-only), email (read-only), phone (editable), address (editable)
- Form to update phone and address
- Saves to `profiles` table via Supabase client

#### `/pedidos` — Order History (protected)

- Redirects to `/auth` if not logged in
- Queries `orders` table filtered by `user_id = user.id`
- Shows list with: date, items summary, total, status badge
- Empty state if no orders

### Navbar Changes

- Logged out: "Iniciar Sesión" link → `/auth`
- Logged in: User name/avatar dropdown with:
  - "Mi Perfil" → `/perfil`
  - "Mis Pedidos" → `/pedidos`
  - Separator
  - "Cerrar Sesión"

### Checkout Integration

- When user is logged in, include `user_id` in the order insert
- The `customer` field in checkout body becomes optional if session exists

### Files to Create/Modify

| File | Action |
|------|--------|
| `context/AuthContext.tsx` | Create |
| `app/auth/page.tsx` | Create |
| `app/perfil/page.tsx` | Create |
| `app/pedidos/page.tsx` | Create |
| `app/layout.tsx` | Modify — wrap with AuthProvider |
| `components/Navbar.tsx` | Modify — add auth UI |
| `components/CartSheet.tsx` | Modify — pass user_id on checkout |
| `app/api/checkout/route.ts` | Modify — accept optional user_id |
| `supabase/rls-policies.sql` | Modify — add profiles RLS |
| `lib/types.ts` | Modify — add Profile type |

### Not Included

- Password reset / forgot password
- Email verification flow (Supabase handles this by default)
- Admin roles
- Remember me / session persistence (Supabase handles this by default)
