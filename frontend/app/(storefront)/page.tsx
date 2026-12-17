import Image from "next/image";
import Link from "next/link";

import { AdSlot } from "@/components/storefront/AdSlot";
import { BrandHero } from "@/components/storefront/BrandHero";
import { CategorySidebar } from "@/components/storefront/CategorySidebar";
import { FestivalStrip } from "@/components/storefront/FestivalStrip";
import { HeroBanner } from "@/components/storefront/HeroBanner";
import { HeroDealStrips } from "@/components/storefront/HeroDealStrips";
import { ProductRail } from "@/components/storefront/ProductRail";
import { PromiseStrip } from "@/components/storefront/PromiseStrip";
import { CategoryTileGraphic } from "@/components/storefront/CategoryTileGraphic";
import { apiFetch } from "@/lib/api";
import type { Category, Page, ProductListItem } from "@/lib/types";
import { discountPercent, isUnreachableImageUrl } from "@/lib/utils";

/**
 * Hero slides should show the range of the shop, not eight laptops in a row --
 * so take the newest product from each of a spread of categories.
 */
const HERO_CATEGORY_ORDER = [
  "smartphones",
  "laptops",
  "cctv-security-cameras",
  "tablets",
  "gps-trackers",
  "audio",
  "desktops",
  "networking",
  "phone-accessories",
  "computer-accessories",
];

/** One request feeds the hero, the deals rail, new arrivals and the category rows. */
async function getCatalogue(): Promise<ProductListItem[]> {
  try {
    const res = await apiFetch<Page<ProductListItem>>("/products", {
      params: { page_size: 100, sort: "newest" },
    });
    return res.items;
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    return await apiFetch<Category[]>("/categories");
  } catch {
    return [];
  }
}

/**
 * Worth putting in front of a shopper. Artwork is no longer a condition --
 * every product is illustrated -- so this is purely about being buyable.
 */
function isSellable(product: ProductListItem): boolean {
  return product.stock_quantity > 0;
}

/** 0 rather than null here, so the deals rail can sort on it directly. */
function dealPercent(product: ProductListItem): number {
  return discountPercent(product.price, product.compare_at_price) ?? 0;
}

function pickHeroProducts(catalogue: ProductListItem[]): ProductListItem[] {
  const bySlug = new Map<string, ProductListItem>();
  for (const product of catalogue) {
    const slug = product.category?.slug;
    if (!slug || bySlug.has(slug) || !isSellable(product)) continue;
    bySlug.set(slug, product);
  }

  const ordered = HERO_CATEGORY_ORDER.map((slug) => bySlug.get(slug)).filter(
    (p): p is ProductListItem => Boolean(p)
  );
  const extras = [...bySlug.entries()]
    .filter(([slug]) => !HERO_CATEGORY_ORDER.includes(slug))
    .map(([, product]) => product);

  return [...ordered, ...extras].slice(0, 6);
}

export default async function HomePage() {
  const [catalogue, categories] = await Promise.all([getCatalogue(), getCategories()]);

  // Categories with nothing in them are dead ends for a shopper.
  const stockedCategories = categories.filter((c) => c.product_count > 0);

  const heroProducts = pickHeroProducts(catalogue);
  const deals = catalogue
    .filter((p) => isSellable(p) && dealPercent(p) > 0)
    .sort((a, b) => dealPercent(b) - dealPercent(a))
    .slice(0, 6);
  // 12 so the hero panel can take 8 and the rail lower down still gets 6.
  const newArrivals = catalogue.filter(isSellable).slice(0, 12);

  // The three biggest categories each get their own row.
  const featuredCategories = [...stockedCategories].sort((a, b) => b.product_count - a.product_count).slice(0, 3);

  return (
    <div>
      {/* Brand statement first: who we are and the four things most people come
          looking for. It carries the page's h1, so there is no separate
          screen-reader-only heading. */}
      <BrandHero>
        <HeroBanner products={heroProducts} aspectClassName="aspect-[16/10] sm:aspect-[16/9]" />
      </BrandHero>

      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-[15rem_1fr] xl:grid-cols-[15rem_1fr_15rem]">
          <CategorySidebar categories={stockedCategories} />
          <div className="flex min-w-0 flex-col">
            {/* The category rail lists all 22 categories and stands taller than
                the carousel; these rotating strips fill the rest of the column. */}
            <HeroDealStrips
              className="flex-1"
              products={deals.length > 0 ? [...deals, ...newArrivals] : newArrivals}
            />
          </div>
          {/* Offers keep their natural height; the ad fills whatever is left,
              so the column reaches the bottom of the category rail with
              something to look at rather than a block of flat colour. */}
          <div className="hidden xl:flex xl:flex-col xl:gap-3">
            <FestivalStrip />
            <AdSlot
              placement="sidebar"
              containerClassName="flex flex-1 flex-col"
              className="relative w-full flex-1 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-black/5"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 xl:hidden">
        <FestivalStrip layout="row" />
      </section>

      {/* Bridges the hero into the catalogue: one flat band, same width and
          corner radius as the hero row above it. */}
      <section className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
        <PromiseStrip />
      </section>

      {stockedCategories.length > 0 && (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
          {/* Popular categories: round photos on a soft tinted band. */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-50 via-white to-accent-50 px-4 py-8 sm:px-8">
            <span className="pointer-events-none absolute -left-10 top-6 h-24 w-24 rounded-full bg-brand-200/50" aria-hidden />
            <span className="pointer-events-none absolute right-16 -top-8 h-20 w-20 rounded-full bg-accent-200/60" aria-hidden />
            <span className="pointer-events-none absolute -bottom-10 right-1/3 h-28 w-28 rounded-full bg-brand-100" aria-hidden />

            <div className="relative mb-6 flex items-end justify-between">
              <h2 className="text-xl font-bold text-ink-900 sm:text-2xl">Popular categories</h2>
              <Link
                href="/products"
                className="text-xs font-bold uppercase tracking-wider text-brand-600 hover:text-ink-900"
              >
                View all
              </Link>
            </div>

            <div className="relative grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {stockedCategories.map((c) => (
                <Link
                  key={c.id}
                  href={`/products?category=${c.slug}`}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="relative aspect-square w-full max-w-[7.5rem] overflow-hidden rounded-full bg-white shadow-md ring-4 ring-white transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:ring-brand-200">
                    {c.image_url && !isUnreachableImageUrl(c.image_url) ? (
                      <Image
                        src={c.image_url}
                        alt=""
                        fill
                        sizes="120px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <CategoryTileGraphic slug={c.slug} name={c.name} />
                    )}
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs font-semibold leading-snug text-ink-900 group-hover:text-brand-600">
                    {c.name}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {c.product_count} {c.product_count === 1 ? "item" : "items"}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <ProductRail
        title="Best deals"
        subtitle="Biggest price drops in stock right now"
        href="/products?sort=price_asc"
        products={deals}
        accent="bg-accent-600"
      />

      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
        <AdSlot placement="homepage_mid" />
      </div>

      <ProductRail
        title="New arrivals"
        subtitle="Latest stock on the shelves"
        href="/products?sort=newest"
        products={newArrivals.slice(0, 6)}
      />

      {featuredCategories.map((category, i) => (
        <ProductRail
          key={category.id}
          title={category.name}
          subtitle={`${category.product_count} products available`}
          href={`/products?category=${category.slug}`}
          products={catalogue.filter((p) => p.category?.slug === category.slug && isSellable(p)).slice(0, 6)}
          accent={["bg-brand-600", "bg-ink-800", "bg-brand-900"][i % 3]}
        />
      ))}

      <div className="pb-10" />
    </div>
  );
}
