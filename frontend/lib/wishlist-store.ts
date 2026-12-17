"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** A product saved for later. Kept in the browser, like the cart. */
export interface WishlistItem {
  productId: number;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  stockQuantity: number;
  categorySlug: string | null;
}

interface WishlistState {
  items: WishlistItem[];
  toggle: (item: WishlistItem) => void;
  remove: (productId: number) => void;
  has: (productId: number) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const items = get().items;
        set({
          items: items.some((i) => i.productId === item.productId)
            ? items.filter((i) => i.productId !== item.productId)
            : [item, ...items],
        });
      },
      remove: (productId) => set({ items: get().items.filter((i) => i.productId !== productId) }),
      has: (productId) => get().items.some((i) => i.productId === productId),
    }),
    { name: "fgt-wishlist" }
  )
);
