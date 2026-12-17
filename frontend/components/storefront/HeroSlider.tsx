"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ProductThumb } from "@/components/storefront/ProductThumb";
import type { ProductListItem } from "@/lib/types";
import { discountPercent, formatCurrency } from "@/lib/utils";

const ROTATE_MS = 5500;

/**
 * Full-width hero slider: one product per slide, a big photo on the left and
 * a large headline, short line, price and "Shop now" on the right, with
 * arrows and dots. Uses the shop's own catalogue photos.
 */
export function HeroSlider({ products }: { products: ProductListItem[] }) {
  const slides = products.slice(0, 6);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  /** Pointer position over the hero, -0.5..0.5 on each axis, for the 3D lean. */
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const go = useCallback(
    (step: number) => setIndex((i) => (i + step + slides.length) % slides.length),
    [slides.length]
  );

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => go(1), ROTATE_MS);
    return () => clearInterval(timer);
  }, [go, paused, slides.length]);

  return (
    <section
      className="relative overflow-hidden bg-gray-100"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setTilt({ x: 0, y: 0 });
      }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      aria-roledescription="carousel"
      aria-label="Featured products"
    >
      <h1 className="sr-only">Francis Gadgets Technologies -- phones, laptops, CCTV and electronics in Uganda</h1>

      {/* Soft geometric backdrop, drawn rather than photographed. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -right-32 top-0 h-full w-2/3 skew-x-[-18deg] bg-white/60" />
        <div className="absolute -right-10 top-0 h-full w-1/3 skew-x-[-18deg] bg-white/50" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
      </div>

      {slides.length === 0 ? (
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-5 px-6 py-20">
          <p className="text-4xl font-extrabold text-ink-900 sm:text-5xl">Your digital dreams, delivered.</p>
          <p className="text-lg text-gray-600">Phones, laptops, CCTV and accessories across Uganda.</p>
          <Link
            href="/products"
            className="rounded-full bg-red-600 px-8 py-3 text-sm font-bold uppercase tracking-wide text-white hover:bg-ink-900"
          >
            Shop now
          </Link>
        </div>
      ) : (
        <div className="relative mx-auto max-w-7xl">
          {slides.map((product, i) => {
            const discount = discountPercent(product.price, product.compare_at_price);
            const active = i === index;
            return (
              <div
                key={product.id}
                aria-hidden={!active}
                className={`grid items-center gap-6 px-6 py-8 transition-opacity duration-700 md:grid-cols-2 md:gap-10 md:px-16 md:py-10 ${
                  active ? "relative opacity-100" : "pointer-events-none absolute inset-0 opacity-0"
                }`}
              >
                <div className="relative mx-auto w-full max-w-xl [perspective:1200px]">
                <Link
                  href={`/products/${product.slug}`}
                  tabIndex={active ? 0 : -1}
                  style={{ transform: `rotateX(${tilt.y * -8}deg) rotateY(${tilt.x * 12}deg)` }}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-20px_rgba(16,15,49,0.35)] transition-transform duration-300 ease-out [transform-style:preserve-3d]"
                >
                  <ProductThumb
                    image={product.images[0]}
                    name={product.name}
                    categorySlug={product.category?.slug}
                    sizes="(max-width: 768px) 90vw, 560px"
                    patternId={`hero-slide-${product.id}`}
                    className={`object-contain p-6 transition-transform duration-[1200ms] motion-safe:animate-float3d ${active ? "scale-100" : "scale-95"}`}
                  />
                  {discount !== null && (
                    <span className="absolute left-0 top-0 bg-red-600 px-3 py-1.5 text-base font-bold text-white">
                      -{discount}%
                    </span>
                  )}
                </Link>
                {/* Floor shadow, so the panel reads as floating above the page. */}
                <div className="mx-auto mt-4 h-4 w-3/4 animate-shadow-pulse rounded-[100%] bg-ink-900/30 blur-md" aria-hidden />
                </div>

                <div className="text-center md:text-left">
                  <p className="line-clamp-2 text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
                    {product.name}
                  </p>
                  {product.category?.name && (
                    <p className="mt-3 text-lg text-gray-600 sm:text-xl">{product.category.name}</p>
                  )}
                  <p className="mt-4 flex flex-wrap items-baseline justify-center gap-x-3 md:justify-start">
                    {discount !== null && product.compare_at_price && (
                      <span className="price text-base text-gray-400 line-through">
                        {formatCurrency(product.compare_at_price)}
                      </span>
                    )}
                    <span className="price text-2xl font-bold text-red-600">{formatCurrency(product.price)}</span>
                  </p>
                  <Link
                    href={`/products/${product.slug}`}
                    tabIndex={active ? 0 : -1}
                    className="mt-6 inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-red-600/25 transition-colors hover:bg-ink-900"
                  >
                    Shop now
                  </Link>
                </div>
              </div>
            );
          })}

          {slides.length > 1 && (
            <>
              <button
                onClick={() => go(-1)}
                aria-label="Previous slide"
                className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ink-900/70 text-white transition-colors hover:bg-ink-900 md:left-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next slide"
                className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ink-900/70 text-white transition-colors hover:bg-ink-900 md:right-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
                {slides.map((p, i) => (
                  <button
                    key={p.id}
                    onClick={() => setIndex(i)}
                    aria-label={`Show slide ${i + 1}`}
                    aria-current={i === index}
                    className={`h-3 w-3 rounded-full border-2 border-white shadow transition-colors ${
                      i === index ? "bg-ink-900" : "bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
