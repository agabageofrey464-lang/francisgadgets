"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

import { ProductThumb } from "@/components/storefront/ProductThumb";
import { WishlistButton } from "@/components/storefront/WishlistButton";
import { Tilt } from "@/components/ui/Tilt";
import { Stars } from "@/components/ui/Stars";
import { useCartStore } from "@/lib/cart-store";
import type { ProductListItem } from "@/lib/types";
import { discountPercent, formatCurrency } from "@/lib/utils";

/**
 * Open catalogue card: no box, a large photo on white, a square red discount
 * tag, the name, a red "In stock" tick, the old price struck through beside
 * the sale price in red, and a solid full-width add-to-cart button.
 */
export function ProductCard({ product }: { product: ProductListItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const image = product.images[0];
  const inStock = product.stock_quantity > 0;
  const lowStock = inStock && product.stock_quantity <= 3;
  const discount = discountPercent(product.price, product.compare_at_price);
  const onSale = discount !== null && Boolean(product.compare_at_price);

  return (
    <Tilt max={8}>
    <div className="group flex h-full flex-col bg-white p-3 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(16,15,49,0.10)]">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-white">
        <ProductThumb
          image={image}
          name={product.name}
          categorySlug={product.category?.slug}
          sizes="(max-width: 768px) 45vw, 260px"
          patternId={`card-dots-${product.id}`}
          className="object-contain p-1 transition-transform duration-500 group-hover:scale-105"
        />

        {inStock && discount !== null && (
          <span className="absolute left-0 top-0 bg-red-600 px-2.5 py-1 text-sm font-bold text-white">
            -{discount}%
          </span>
        )}
        {!inStock && (
          <span className="absolute left-0 top-0 bg-ink-900 px-2.5 py-1 text-sm font-semibold text-white">Sold out</span>
        )}
        <WishlistButton product={product} className="absolute right-0 top-0" />
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.75rem] text-[15px] font-medium leading-snug text-ink-900 transition-colors hover:text-red-600"
        >
          {product.name}
        </Link>

        <div className="mt-1 min-h-[1.125rem]">
          <Stars average={product.rating_average} count={product.review_count} />
        </div>

        <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${inStock ? "text-ink-900" : "text-gray-400"}`}>
          {inStock ? (
            <Check className="h-4 w-4 text-red-600" strokeWidth={3} />
          ) : (
            <X className="h-4 w-4" />
          )}
          {inStock ? (lowStock ? `Only ${product.stock_quantity} left` : "In stock") : "Out of stock"}
        </p>

        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3">
          {onSale && (
            <span className="price text-sm text-gray-400 line-through">
              {formatCurrency(product.compare_at_price as string)}
            </span>
          )}
          <span className={`price text-lg font-bold leading-none ${onSale ? "text-red-600" : "text-ink-900"}`}>
            {formatCurrency(product.price)}
          </span>
        </p>

        <button
          disabled={!inStock}
          onClick={() => {
            addItem({
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: parseFloat(product.price),
              image: image?.url ?? null,
              stockQuantity: product.stock_quantity,
            });
            toast.success(`${product.name} added to cart`);
          }}
          className="mt-4 flex w-full items-center justify-center bg-red-600 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-ink-900 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
        >
          {inStock ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </div>
    </Tilt>
  );
}
