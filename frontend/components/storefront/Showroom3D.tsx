"use client";

import { ChevronLeft, ChevronRight, Rotate3d } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ProductThumb } from "@/components/storefront/ProductThumb";
import type { ProductListItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

/**
 * "3D showroom": featured products stand on a ring that turns in perspective.
 * It spins slowly on its own; arrows, a drag or a swipe turn it by hand, and
 * clicking the front product opens it. Pure CSS 3D -- no extra libraries.
 */
export function Showroom3D({ products }: { products: ProductListItem[] }) {
  const items = products.slice(0, 8);
  const count = items.length;
  const step = 360 / Math.max(count, 1);
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; start: number } | null>(null);
  /** True once a drag has moved, so the release does not also open a product. */
  const moved = useRef(false);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setAngle((a) => a - step), 3200);
    return () => clearInterval(timer);
  }, [paused, count, step]);

  if (count < 3) return null;

  // Which product currently faces the shopper.
  const front = ((Math.round(-angle / step) % count) + count) % count;
  const radius = 420;

  return (
    <section className="relative mx-auto mt-10 max-w-7xl overflow-hidden px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-ink-900 via-brand-950 to-ink-900 px-4 pb-10 pt-8 text-white sm:px-8">
        {/* Spotlight and floor. */}
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-500/25 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(ellipse_at_center,rgba(246,159,62,0.18),transparent_65%)]" aria-hidden />

        <div className="relative flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-400">
              <Rotate3d className="h-4 w-4" />
              3D showroom
            </p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Spin through our best sellers</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setAngle((a) => a + step)}
              aria-label="Turn left"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-ink-900"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setAngle((a) => a - step)}
              aria-label="Turn right"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-ink-900"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          className="relative mx-auto mt-6 h-[22rem] select-none [perspective:1400px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => {
            setPaused(false);
            drag.current = null;
          }}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, start: angle };
            moved.current = false;
          }}
          onClickCapture={(e) => {
            if (moved.current) e.preventDefault();
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            if (Math.abs(e.clientX - drag.current.x) > 5) moved.current = true;
            setAngle(drag.current.start + (e.clientX - drag.current.x) * 0.35);
          }}
          onPointerUp={() => {
            if (drag.current) setAngle((a) => Math.round(a / step) * step);
            drag.current = null;
          }}
        >
          <div
            className="absolute left-[calc(50%-6.5rem)] top-6 h-72 w-52 transition-transform duration-700 ease-out [transform-style:preserve-3d]"
            style={{ transform: `translateZ(-${radius}px) rotateY(${angle}deg)` }}
          >
            {items.map((product, i) => {
              const isFront = i === front;
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  draggable={false}
                  tabIndex={isFront ? 0 : -1}
                  className={`absolute inset-0 flex flex-col overflow-hidden rounded-2xl bg-white p-3 text-ink-900 shadow-2xl transition-[filter,opacity] duration-500 [backface-visibility:hidden] ${
                    isFront ? "ring-4 ring-accent-400" : "opacity-80 brightness-75"
                  }`}
                  style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-50">
                    <ProductThumb
                      image={product.images[0]}
                      name={product.name}
                      categorySlug={product.category?.slug}
                      sizes="208px"
                      patternId={`showroom-${product.id}`}
                      className="object-contain p-3"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug">{product.name}</p>
                  <p className="price mt-auto text-base font-bold text-red-600">{formatCurrency(product.price)}</p>
                </Link>
              );
            })}
          </div>

          {/* Reflection pool under the ring. */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 h-10 w-[70%] -translate-x-1/2 rounded-[100%] bg-black/50 blur-xl" aria-hidden />
        </div>

        <p className="relative text-center text-xs text-white/50">Drag, swipe or use the arrows to turn the showroom</p>
      </div>
    </section>
  );
}
