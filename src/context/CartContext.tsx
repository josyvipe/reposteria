"use client";

import { createContext, useContext, useReducer, useCallback, useMemo, type ReactNode } from "react";
import type { Product, CartItem, SelectedAddon } from "@/lib/types";
import { maxPurchaseQuantity } from "@/lib/stock";

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; payload: { product: Product; addons: SelectedAddon[] } }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } }
  | { type: "CLEAR_CART" };

const CartContext = createContext<{
  items: CartItem[];
  addItem: (product: Product, addons?: SelectedAddon[]) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
} | null>(null);

function addonKey(addons: SelectedAddon[]): string {
  return addons
    .map((a) => a.id)
    .sort()
    .join("|");
}

function itemUnitPrice(item: CartItem): number {
  const addonsTotal = item.addons.reduce((sum, a) => sum + a.price, 0);
  return item.product.price + addonsTotal;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const { product, addons } = action.payload;
      const key = addonKey(addons);
      const limit = maxPurchaseQuantity(product, Number.MAX_SAFE_INTEGER);
      const existing = state.items.find(
        (i) => i.product.id === product.id && addonKey(i.addons) === key
      );
      if (existing) {
        if (existing.quantity >= limit) return state;
        return {
          items: state.items.map((i) =>
            i.product.id === product.id && addonKey(i.addons) === key
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return { items: [...state.items, { product, quantity: 1, addons }] };
    }
    case "REMOVE_ITEM":
      return { items: state.items.filter((i) => i.product.id !== action.payload) };
    case "UPDATE_QUANTITY": {
      return {
        items: state.items.flatMap((i) => {
          const limit = maxPurchaseQuantity(i.product, Number.MAX_SAFE_INTEGER);
          const quantity = Math.min(Math.max(0, action.payload.quantity), limit);
          const updated = i.product.id === action.payload.id
            ? { ...i, quantity }
            : i;
          return updated.quantity > 0 ? [updated] : [];
        }),
      };
    }
    case "CLEAR_CART":
      return { items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem = useCallback((product: Product, addons: SelectedAddon[] = []) => {
    dispatch({ type: "ADD_ITEM", payload: { product, addons } });
  }, []);

  const removeItem = useCallback((productId: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: productId });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id: productId, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = state.items.reduce(
    (sum, i) => sum + itemUnitPrice(i) * i.quantity,
    0
  );

  const value = useMemo(
    () => ({
      items: state.items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
    }),
    [state.items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
