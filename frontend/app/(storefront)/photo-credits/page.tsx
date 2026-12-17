import type { Metadata } from "next";
import Link from "next/link";

import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Credits and licences for the product photos used on Francis Gadgets Technologies.",
  alternates: { canonical: "/photo-credits" },
};

export default function PhotoCreditsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">Photo credits</h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-600">
        Some product photos in our shop come from{" "}
        <a
          href="https://commons.wikimedia.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-600 hover:underline"
        >
          Wikimedia Commons
        </a>{" "}
        and are used under the licences listed below. Photos may have been resized or cropped, and some show a
        similar model rather than the exact item we stock. We thank the photographers for sharing their work.
      </p>

      <div className="mt-8 overflow-x-auto rounded-xl border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th scope="col" className="px-4 py-3">Photo</th>
              <th scope="col" className="px-4 py-3">Author</th>
              <th scope="col" className="px-4 py-3">Licence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white text-gray-600">
            {PHOTO_CREDITS.map((credit) => (
              <tr key={credit.file}>
                <td className="px-4 py-3">
                  <a
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-words text-brand-600 hover:underline"
                  >
                    {credit.file}
                  </a>
                </td>
                <td className="px-4 py-3">{credit.author}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {credit.licenseUrl ? (
                    <a
                      href={credit.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-brand-600 hover:underline"
                    >
                      {credit.license}
                    </a>
                  ) : (
                    credit.license
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-6 text-xs text-gray-400">
        Photographer and want a credit changed? <Link href="/contact" className="hover:text-brand-600">Contact us</Link>.
      </p>
    </div>
  );
}
