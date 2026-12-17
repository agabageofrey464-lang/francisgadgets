"use client";

import { ChevronDown, Heart, LayoutGrid, LogOut, Menu, ShoppingCart, User as UserIcon } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { MobileMenu } from "@/components/storefront/MobileMenu";
import { SearchBar } from "@/components/storefront/SearchBar";
import { UgandaFlagIcon } from "@/components/storefront/UgandaFlagIcon";
import { apiFetch } from "@/lib/api";
import { cartCount, useCartStore } from "@/lib/cart-store";
import type { Category } from "@/lib/types";
import { useWishlistStore } from "@/lib/wishlist-store";

/** Header links beside the logo -- the pages people look for before buying. */
const HEADER_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/track-order", label: "Track Order" },
  { href: "/contact", label: "Contact Us" },
];

/** Category shortcuts in the menu bar. The full list lives under "All Categories". */
const MENU_LINKS = [
  { href: "/products?category=smartphones", label: "Smartphones" },
  { href: "/products?category=laptops", label: "Laptops", hideBelow: "lg" },
  { href: "/products?category=cctv-security-cameras", label: "CCTV & Security", hideBelow: "xl" },
  { href: "/gallery", label: "Our Works", hideBelow: "xl" },
] as const;

const HIDE_CLASS: Record<string, string> = {
  lg: "hidden lg:inline-flex",
  xl: "hidden xl:inline-flex",
};

/** Round icon button with an optional count bubble, used for wishlist and cart. */
function CountIcon({
  href,
  label,
  count,
  children,
}: {
  href: string;
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={`${label} (${count})`}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-brand-700"
    >
      {children}
      <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-red-600 shadow">
        {count}
      </span>
    </Link>
  );
}

export function Navbar() {
  const { data: session } = useSession();
  const items = useCartStore((s) => s.items);
  const wishlist = useWishlistStore((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [shopOpen, setShopOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    apiFetch<Category[]>("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const count = mounted ? cartCount(items) : 0;
  const saved = mounted ? wishlist.length : 0;

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Row 0 -- announcement bar. */}
      <div className="bg-red-600 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2 text-xs font-medium sm:px-6 sm:text-[13px]">
          <p className="min-w-0 truncate">
            Same-day delivery in Kampala &middot; Nationwide courier across Uganda &middot; Pay with MTN, Airtel or
            card &middot; Genuine products with warranty
          </p>
          <span className="ml-auto hidden shrink-0 items-center gap-1.5 font-semibold sm:flex">
            <UgandaFlagIcon className="h-3 w-[18px] shrink-0 rounded-[2px]" />
            English
          </span>
        </div>
      </div>

      {/* Row 1 -- logo, page links and account. */}
      <div className="bg-ink-900">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 md:gap-6">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="-ml-2 rounded-full p-2 text-white hover:bg-white/10 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image
              src="/brand/logo.jpg"
              alt="Francis Gadgets Technologies"
              width={52}
              height={52}
              className="rounded-full ring-2 ring-white/20"
            />
            <span className="text-base font-extrabold leading-tight text-white sm:text-lg">
              Francis Gadgets
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-400">
                Technologies
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center md:flex">
            {HEADER_LINKS.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 text-[15px] font-bold text-white transition-colors hover:text-accent-400 ${
                  i > 0 ? "border-l border-white/20" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-2 md:border-l md:border-white/20 md:pl-4">
            <Link
              href={session ? "/account" : "/login"}
              aria-label={session ? "My account" : "Sign in"}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-ink-900"
            >
              <UserIcon className="h-5 w-5" />
            </Link>
            {session && (
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label="Sign out"
                className="hidden h-11 w-11 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-ink-900 sm:grid"
              >
                <LogOut className="h-5 w-5" />
              </button>
            )}
            {/* On phones the menu bar is hidden, so the cart sits up here. */}
            <Link
              href="/cart"
              aria-label={`Cart (${count})`}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-white/40 text-white md:hidden"
            >
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2 -- menu bar: all categories, shortcuts, search, wishlist and cart. */}
      <div className="hidden bg-brand-700 md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 py-2.5 sm:px-6">
          <div className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
            <Link
              href="/products"
              className="flex items-center gap-2 border-r border-white/20 py-2.5 pr-5 text-[15px] font-extrabold text-white"
            >
              <LayoutGrid className="h-4 w-4" />
              All Categories
              <ChevronDown className="h-4 w-4" />
            </Link>
            {shopOpen && categories.length > 0 && (
              <div className="absolute left-0 top-full z-50 grid w-[34rem] grid-cols-2 gap-0.5 rounded-b-xl border border-gray-200 bg-white p-2 shadow-xl">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/products?category=${c.slug}`}
                    className="flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700"
                  >
                    <span className="min-w-0 truncate">{c.name}</span>
                    {c.product_count > 0 && (
                      <span className="shrink-0 text-[11px] text-gray-400">{c.product_count}</span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <nav className="flex min-w-0 items-center gap-6 text-[15px] font-bold text-white">
            {MENU_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap transition-colors hover:text-accent-300 ${
                  "hideBelow" in link ? HIDE_CLASS[link.hideBelow as string] : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <SearchBar categories={categories} className="ml-auto w-full max-w-md" />

          <div className="flex shrink-0 items-center gap-3">
            <CountIcon href="/wishlist" label="Wishlist" count={saved}>
              <Heart className="h-5 w-5" />
            </CountIcon>
            <CountIcon href="/cart" label="Cart" count={count}>
              <ShoppingCart className="h-5 w-5" />
            </CountIcon>
          </div>
        </div>
      </div>

      {/* Row 3 -- search on phones, where it matters most. */}
      <div className="border-t border-gray-100 bg-white px-4 py-2.5 md:hidden">
        <SearchBar categories={categories} />
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        categories={categories}
        isAuthenticated={Boolean(session)}
      />
    </header>
  );
}
