"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductThumb } from "@/components/storefront/ProductThumb";
import type { ProductListItem } from "@/lib/types";

interface ProductRailProps {
  title: string;
  /** Small line under the title, e.g. what makes this row worth scanning. */
  subtitle?: string;
  href: string;
  products: ProductListItem[];
  /** Solid accent bar beside the title, matching the festival strip's flat-colour treatment. */
  accent?: string;
  /** Big words for the tall promo panel at the start of the row (wide screens). */
  bannerTitle?: string;
}

/**
 * A marketplace-style carousel: cards scroll sideways with snap points, and
 * chevrons appear on pointer devices once there is something to scroll to.
 */
export function ProductRail({
  title,
  subtitle,
  href,
  products,
  accent = "bg-brand-600",
  bannerTitle,
}: ProductRailProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const sync = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    sync();
    const el = scroller.current;
    if (!el) return;

    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync, products.length]);

  const scrollBy = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.8, 240), behavior: "smooth" });
  };

  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-end justify-between gap-3 border-b border-gray-200 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`h-8 w-1.5 shrink-0 ${accent}`} aria-hidden />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-ink-900 sm:text-xl">{title}</h2>
            {subtitle && <p className="truncate text-xs text-gray-500">{subtitle}</p>}
          </div>
        </div>
        <Link href={href} className="shrink-0 text-xs font-bold uppercase tracking-wider text-brand-600 hover:text-ink-900">
          See all
        </Link>
      </div>

      <div className="flex gap-4">
        {bannerTitle && <RailBanner title={bannerTitle} href={href} product={products[0]} />}

      <div className="relative min-w-0 flex-1">
        <div
          ref={scroller}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div key={product.id} className="w-[10.5rem] shrink-0 snap-start sm:w-[12.5rem] lg:w-[13.5rem]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        {!atStart && (
          <button
            onClick={() => scrollBy(-1)}
            aria-label={`Scroll ${title} left`}
            className="absolute -left-3 top-[8rem] hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-gray-200 bg-white text-ink-900 shadow-md transition-colors hover:bg-gray-50 md:grid"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
        {!atEnd && (
          <button
            onClick={() => scrollBy(1)}
            aria-label={`Scroll ${title} right`}
            className="absolute -right-3 top-[8rem] hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-gray-200 bg-white text-ink-900 shadow-md transition-colors hover:bg-gray-50 md:grid"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
      </div>
    </section>
  );
}

/**
 * Tall promo panel that opens a row on wide screens: big uppercase words over
 * a brand gradient, the row's lead product photo, and a "Shop now" button.
 * Built from the shop's own photos, so no stock banner art is needed.
 */
function RailBanner({ title, href, product }: { title: string; href: string; product?: ProductListItem }) {
  return (
    <Link
      href={href}
      className="group relative hidden w-[15rem] shrink-0 flex-col justify-between overflow-hidden bg-gradient-to-b from-brand-700 via-brand-800 to-ink-900 p-6 text-white lg:flex"
    >
      <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" aria-hidden />
      <span className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-accent-400/15" aria-hidden />

      <p className="relative font-display text-3xl font-black uppercase leading-[0.95] tracking-tight">{title}</p>

      {product && (
        <div className="relative my-4 aspect-square w-full overflow-hidden rounded-full bg-white/95 shadow-2xl ring-4 ring-white/20">
          <ProductThumb
            image={product.images[0]}
            name={product.name}
            categorySlug={product.category?.slug}
            sizes="200px"
            patternId={`rail-banner-${product.id}`}
            className="object-contain p-6 transition-transform duration-500 group-hover:scale-110"
          />
        </div>
      )}

      <span className="relative inline-flex w-fit items-center border-2 border-white px-5 py-2 text-sm font-black uppercase tracking-wider transition-colors group-hover:bg-white group-hover:text-ink-900">
        Shop now
      </span>
    </Link>
  );
}
