export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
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
