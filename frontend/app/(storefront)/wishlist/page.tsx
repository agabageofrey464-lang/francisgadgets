"use client";

import { Heart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useCartStore } from "@/lib/cart-store";
import { formatCurrency } from "@/lib/utils";
import { useWishlistStore } from "@/lib/wishlist-store";

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const list = mounted ? items : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="flex items-center gap-3 text-2xl font-bold text-ink-900">
        <span className="h-8 w-1.5 bg-red-600" aria-hidden />
        My wishlist
      </h1>
      <p className="mt-1 text-sm text-gray-500">Products you saved on this device.</p>

      {list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <Heart className="h-10 w-10 text-gray-300" />
          <p className="mt-3 font-semibold text-ink-900">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-gray-500">Tap the heart on any product to save it here.</p>
          <Link
            href="/products"
            className="mt-6 bg-red-600 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white hover:bg-ink-900"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
          {list.map((item) => {
            const inStock = item.stockQuantity > 0;
            return (
              <li key={item.productId} className="flex items-center gap-4 p-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-50"
                >
                  {item.image && (
                    <Image src={item.image} alt="" fill sizes="80px" className="object-contain p-1.5" />
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="line-clamp-2 text-sm font-medium text-ink-900 hover:text-red-600"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                    {item.compareAtPrice && item.compareAtPrice > item.price && (
                      <span className="price text-xs text-gray-400 line-through">
                        {formatCurrency(item.compareAtPrice)}
                      </span>
                    )}
                    <span className="price font-bold text-red-600">{formatCurrency(item.price)}</span>
                  </p>
                </div>
                <button
                  disabled={!inStock}
                  onClick={() => {
                    addItem({
                      productId: item.productId,
                      name: item.name,
                      slug: item.slug,
                      price: item.price,
                      image: item.image,
                      stockQuantity: item.stockQuantity,
                    });
                    toast.success(`${item.name} added to cart`);
                  }}
                  className="hidden bg-red-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-ink-900 disabled:bg-gray-200 disabled:text-gray-400 sm:block"
                >
                  {inStock ? "Add to cart" : "Out of stock"}
                </button>
                <button
                  onClick={() => remove(item.productId)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  className="grid h-9 w-9 place-items-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
