import { supabase } from "@/context/AuthContext";
import type { Order, OrderEvent, Product, Category, Coupon } from "./types";

export interface OrderWithEvents extends Order {
  events?: OrderEvent[];
}

async function withAuth(init?: RequestInit): Promise<RequestInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token ?? "";
  return {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
      Authorization: `Bearer ${token}`,
    },
  };
}

async function handle<T>(res: Response): Promise<T> {
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  if (!res.ok) {
    throw new Error(body?.error ?? "Error del servidor");
  }
  return body as T;
}

// ---- Pedidos ----
export async function getAdminOrders(status?: string): Promise<OrderWithEvents[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return handle(await fetch(`/api/admin/orders${query}`, await withAuth()));
}

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<OrderWithEvents> {
  return handle(
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      ...(await withAuth()),
      body: JSON.stringify({ status }),
    })
  );
}

// ---- Productos ----
export async function getAdminProducts(): Promise<Product[]> {
  return handle(await fetch("/api/admin/products", await withAuth()));
}

export interface ProductInput {
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: string | null;
  featured: boolean;
  stock: number | null;
  ingredients: string | null;
  size_options: { label: string; price_extra: number }[] | null;
}

export async function createAdminProduct(input: ProductInput): Promise<Product> {
  return handle(
    await fetch("/api/admin/products", {
      method: "POST",
      ...(await withAuth()),
      body: JSON.stringify(input),
    })
  );
}

export async function updateAdminProduct(
  productId: string,
  input: Partial<ProductInput>
): Promise<Product> {
  return handle(
    await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      ...(await withAuth()),
      body: JSON.stringify(input),
    })
  );
}

export async function deleteAdminProduct(productId: string): Promise<{ ok: boolean }> {
  return handle(
    await fetch(`/api/admin/products/${productId}`, {
      method: "DELETE",
      ...(await withAuth()),
    })
  );
}

// ---- Categorías ----
export async function getAdminCategories(): Promise<Category[]> {
  return handle(await fetch("/api/admin/categories", await withAuth()));
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
}

export async function createAdminCategory(input: CategoryInput): Promise<Category> {
  return handle(
    await fetch("/api/admin/categories", {
      method: "POST",
      ...(await withAuth()),
      body: JSON.stringify(input),
    })
  );
}

export async function updateAdminCategory(
  categoryId: string,
  input: Partial<CategoryInput>
): Promise<Category> {
  return handle(
    await fetch(`/api/admin/categories/${categoryId}`, {
      method: "PATCH",
      ...(await withAuth()),
      body: JSON.stringify(input),
    })
  );
}

export async function deleteAdminCategory(categoryId: string): Promise<{ ok: boolean }> {
  return handle(
    await fetch(`/api/admin/categories/${categoryId}`, {
      method: "DELETE",
      ...(await withAuth()),
    })
  );
}

// ---- Cupones ----
export async function getAdminCoupons(): Promise<Coupon[]> {
  return handle(await fetch("/api/admin/coupons", await withAuth()));
}

export interface CouponInput {
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_order: number;
  max_discount: number | null;
  active: boolean;
  usage_limit: number | null;
  starts_at: string | null;
  expires_at: string | null;
}

export async function createAdminCoupon(input: CouponInput): Promise<Coupon> {
  return handle(
    await fetch("/api/admin/coupons", {
      method: "POST",
      ...(await withAuth()),
      body: JSON.stringify(input),
    })
  );
}

export async function updateAdminCoupon(
  couponId: string,
  input: Partial<CouponInput>
): Promise<Coupon> {
  return handle(
    await fetch(`/api/admin/coupons/${couponId}`, {
      method: "PATCH",
      ...(await withAuth()),
      body: JSON.stringify(input),
    })
  );
}

export async function deleteAdminCoupon(couponId: string): Promise<{ ok: boolean }> {
  return handle(
    await fetch(`/api/admin/coupons/${couponId}`, {
      method: "DELETE",
      ...(await withAuth()),
    })
  );
}