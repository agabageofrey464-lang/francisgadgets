"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import type { ProductListItem } from "@/lib/types";
import { useWishlistStore } from "@/lib/wishlist-store";

/** Heart toggle that saves a product to the wishlist kept in this browser. */
export function WishlistButton({ product, className = "" }: { product: ProductListItem; className?: string }) {
  const toggle = useWishlistStore((s) => s.toggle);
  const saved = useWishlistStore((s) => s.items.some((i) => i.productId === product.id));
  // The list lives in localStorage, so only trust it after hydration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted && saved;

  return (
    <button
      type="button"
      aria-label={active ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle({
          productId: product.id,
          name: product.name,
          slug: product.slug,
          price: parseFloat(product.price),
          compareAtPrice: product.compare_at_price ? parseFloat(product.compare_at_price) : null,
          image: product.images[0]?.url ?? null,
          stockQuantity: product.stock_quantity,
          categorySlug: product.category?.slug ?? null,
        });
        toast.success(active ? "Removed from wishlist" : "Saved to wishlist");
      }}
      className={`grid h-9 w-9 place-items-center rounded-full bg-white text-ink-900 shadow-sm ring-1 ring-gray-200 transition-colors hover:text-red-600 ${className}`}
    >
      <Heart className={`h-[18px] w-[18px] ${active ? "fill-red-600 text-red-600" : ""}`} />
    </button>
  );
}
