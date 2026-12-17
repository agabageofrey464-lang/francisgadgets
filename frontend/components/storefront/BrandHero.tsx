import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";

import { CONTACT } from "@/lib/social";

/**
 * The homepage hero: brand statement on the left, the rotating product
 * carousel on the right, both inside one dark band.
 *
 * They used to be two stacked sections -- a full-height brand panel with the
 * carousel below it -- which read as two competing heroes. Side by side, the
 * promise and the proof sit together and the shop starts higher up the page.
 *
 * It carries the page's h1; the homepage has no other visible headline at that
 * level.
 *
 * Deliberately a slim band rather than a full-height hero: the shopping row
 * (category rail, carousel, offers) sits immediately beneath it and is what
 * people actually came for. It also carries no category tiles -- those would be
 * the third way to reach a category on one page, after the rail below it and
 * the "Shop by category" grid further down.
 */
export function BrandHero({ children }: { children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-gray-100 bg-gradient-to-br from-brand-50 via-white to-white">
      <div
        className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-accent-200/30 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 md:py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
            New arrivals every week
          </span>

          <h1 className="text-2xl font-extrabold leading-[1.1] tracking-tight text-ink-900 sm:text-3xl md:text-5xl">
            Your digital dreams, <span className="bg-brand-flag bg-clip-text text-transparent">delivered.</span>
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
            Genuine phones, laptops, desktops, CCTV and security cameras, GPS trackers and accessories &mdash; sourced
            properly, priced fairly, and delivered anywhere in Uganda.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Shop now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={CONTACT.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:border-ink-900"
            >
              Ask us on WhatsApp
            </a>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600 lg:justify-start">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Genuine products
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-brand-600" />
              Fast delivery across Uganda
            </span>
          </div>
        </div>

        {/* The carousel. Rendered as a child so this component stays about
            layout and the homepage keeps deciding which products to show. */}
        {children && <div className="min-w-0">{children}</div>}

      </div>
    </section>
  );
}
