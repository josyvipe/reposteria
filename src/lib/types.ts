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
  created_at: string;
}
