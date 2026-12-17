"use client";

import { ArrowRight, Flame } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ProductThumb } from "@/components/storefront/ProductThumb";
import { Tilt } from "@/components/ui/Tilt";
import type { ProductListItem } from "@/lib/types";
import { discountPercent, formatCurrency, splitPrice } from "@/lib/utils";

/**
 * "Hot deals" panel beside the category rail: a white card holding a 2 x 2
 * grid of deal tiles. Each tile rotates through its own set of discounted
 * products on a staggered clock, so the panel always changes somewhere without
 * every tile flipping at once.
 *
 * Light tiles on a white card, with the brand purple for prices and the logo
 * orange only on the discount badge, so the eye goes to the saving.
 */

/** How many tiles to show (a 2 x 2 grid). */
const LANES = 4;

const ROTATE_MS = 3800;
/** Offset between tiles so they never all turn over on the same tick. */
const STAGGER_MS = 1100;

function DealTile({ products, delay }: { products: ProductListItem[]; delay: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (products.length <= 1) return;
    const start = setTimeout(() => {
      setIndex((i) => (i + 1) % products.length);
    }, delay);
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % products.length);
    }, ROTATE_MS);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [products.length, delay]);

  const product = products[index];
  if (!product) return null;

  const discount = discountPercent(product.price, product.compare_at_price);
  const [currency, amount] = splitPrice(product.price);

  return (
    <Tilt max={6} glare={false}>
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex h-full min-h-[9rem] items-center gap-4 overflow-hidden rounded-xl bg-gray-50 p-4 ring-1 ring-gray-100 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-900/10 hover:ring-brand-300"
    >
      {/* Soft brand glow behind the photo. */}
      <span
        className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-white blur-2xl"
        aria-hidden
      />

      <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 xl:w-28">
        <ProductThumb
          image={product.images[0]}
          name={product.name}
          categorySlug={product.category?.slug}
          sizes="112px"
          patternId={`deal-art-${product.id}`}
          className="object-contain p-2 transition-transform duration-500 group-hover:scale-110"
        />
      </div>

      <span className="relative flex min-w-0 flex-1 flex-col">
        {product.category?.name && (
          <span className="mb-1 truncate text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            {product.category.name}
          </span>
        )}
        <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink-900 group-hover:text-brand-700">
          {product.name}
        </span>

        <span className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[11px] font-semibold text-brand-600">{currency}</span>
          <span className="price text-xl font-extrabold leading-none text-brand-700">{amount}</span>
        </span>
        {product.compare_at_price && discount !== null && (
          <span className="price mt-1 text-xs text-gray-400 line-through">
            {formatCurrency(product.compare_at_price)}
          </span>
        )}

        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
          Shop now
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </span>

      {discount !== null && (
        <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-extrabold leading-none text-white shadow-sm">
          -{discount}%
        </span>
      )}

      {/* Which of this tile's products is showing. */}
      {products.length > 1 && (
        <span className="absolute bottom-2.5 right-3 flex gap-1" aria-hidden>
          {products.map((p, i) => (
            <span
              key={p.id}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === index ? "w-4 bg-ink-900" : "w-1 bg-gray-300"
              }`}
            />
          ))}
        </span>
      )}
    </Link>
    </Tilt>
  );
}

export function HeroDealStrips({
  products,
  className = "",
}: {
  products: ProductListItem[];
  className?: string;
}) {
  // Genuine reductions first; top up with newest stock if there are not enough
  // to fill the tiles, so the panel is never half empty.
  const discounted = products.filter((p) => discountPercent(p.price, p.compare_at_price) !== null);
  const pool = discounted.length >= LANES * 2 ? discounted : [...discounted, ...products].slice(0, LANES * 3);
  if (pool.length === 0) return null;

  // Deal the pool round-robin so each tile cycles a different set.
  const lanes: ProductListItem[][] = Array.from({ length: LANES }, () => []);
  pool.forEach((product, i) => lanes[i % LANES].push(product));
  const filled = lanes.filter((lane) => lane.length > 0);

  return (
    <section
      className={`hidden min-h-[23rem] flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:flex ${className}`}
      aria-label="Current deals"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent-400 to-accent-500 text-white shadow-sm">
            <Flame className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold leading-tight text-ink-900">Hot deals</h2>
            <p className="text-xs text-gray-500">Best prices on genuine stock</p>
          </div>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-ink-900 transition-colors hover:border-ink-900"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-3">
        {filled.map((lane, i) => (
          <DealTile key={i} products={lane} delay={i * STAGGER_MS} />
        ))}
      </div>
    </section>
  );
}
