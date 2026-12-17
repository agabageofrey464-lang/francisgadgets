"use client";

import { Check, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

import { ProductThumb } from "@/components/storefront/ProductThumb";
import { Stars } from "@/components/ui/Stars";
import { useCartStore } from "@/lib/cart-store";
import type { ProductListItem } from "@/lib/types";
import { discountPercent, formatCurrency, splitPrice } from "@/lib/utils";

/**
 * Catalogue-style product card: a bordered white cell with the photo on top,
 * a small discount tag, stock line, price and a full-width add-to-cart button.
 * Cards sit edge to edge in a grid so a shelf reads as one clean table.
 */
export function ProductCard({ product }: { product: ProductListItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const image = product.images[0];
  const inStock = product.stock_quantity > 0;
  const lowStock = inStock && product.stock_quantity <= 3;
  const discount = discountPercent(product.price, product.compare_at_price);
  const [currency, amount] = splitPrice(product.price);

  return (
    <div className="group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-3 transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-xl hover:shadow-ink-900/10">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden rounded-lg bg-gray-50">
        <ProductThumb
          image={image}
          name={product.name}
          categorySlug={product.category?.slug}
          sizes="(max-width: 768px) 45vw, 220px"
          patternId={`card-dots-${product.id}`}
          className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
        />

        {inStock && discount !== null && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
            -{discount}%
          </span>
        )}
        {!inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-ink-900 px-2 py-0.5 text-[11px] font-semibold text-white">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        {product.category?.name && (
          <p className="mb-1 truncate text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            {product.category.name}
          </p>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-ink-900 hover:text-brand-600"
        >
          {product.name}
        </Link>

        <div className="mt-1 min-h-[1.125rem]">
          <Stars average={product.rating_average} count={product.review_count} />
        </div>

        <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${inStock ? "text-emerald-600" : "text-gray-400"}`}>
          {inStock ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" />}
          {inStock ? (lowStock ? `Only ${product.stock_quantity} left` : "In stock") : "Out of stock"}
        </p>

        <div className="mt-auto pt-2">
          <p className="price h-4 text-xs text-gray-400 line-through">
            {discount !== null && product.compare_at_price ? formatCurrency(product.compare_at_price) : ""}
          </p>
          <p className="flex items-baseline gap-1">
            <span className="text-xs font-semibold text-ink-900">{currency}</span>
            <span className="price text-lg font-extrabold leading-none text-ink-900">{amount}</span>
          </p>
        </div>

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
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-600 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
        >
          {inStock && <ShoppingCart className="h-3.5 w-3.5" />}
          {inStock ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </div>
  );
}
