export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
}

export interface SizeOption {
  label: string;
  price_extra: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: string | null;
  featured: boolean;
  created_at: string;
  ingredients: string | null;
  size_options: SizeOption[] | null;
  stock: number | null;
  categories?: Category | null;
}

import type { LucideIcon } from "lucide-react";

export interface Addon {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: LucideIcon;
}

export interface ProductAddonGroup {
  label: string;
  addons: Addon[];
}

export interface SelectedAddon {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  addons: SelectedAddon[];
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  role: "customer" | "admin" | null;
  points_balance: number;
  created_at: string;
}

export interface Order {
  id: string;
  preference_id: string;
  payment_id: string | null;
  status: string;
  items: { name: string; quantity: number; unit_price: number; id?: string }[];
  customer: { name?: string; email?: string } | null;
  total: number;
  user_id: string | null;
  delivery_type: "pickup" | "delivery" | null;
  delivery_district: string | null;
  delivery_address: string | null;
  delivery_cost: number | null;
  coupon_id: string | null;
  coupon_code: string | null;
  coupon_discount: number;
  points_redeemed: number;
  points_discount: number;
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_order: number;
  max_discount: number | null;
  active: boolean;
  usage_limit: number | null;
  used_count: number;
  expires_at: string | null;
  starts_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  author_name?: string | null;
}

export interface ReviewAggregate {
  avg: number;
  count: number;
}

export interface OrderEvent {
  id: string;
  order_id: string;
  event: string;
  from_status: string | null;
  to_status: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
}
