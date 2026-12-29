import type { Metadata } from 'next';
import Link from 'next/link';
import { getAbsoluteUrl } from '@/utils/Helpers';

const NEW_ARTICLE_PATH = '/resources/private-lender-queensland/';

/**
 * Old article URL kept so existing links and search results still resolve.
 * The site is a static export on GitHub Pages, so the redirect is a
 * zero-second meta refresh plus a canonical pointing at the new URL.
 */
export const metadata: Metadata = {
  title: 'Page Moved',
  robots: { index: false, follow: true },
  alternates: { canonical: getAbsoluteUrl('/resources/private-lender-queensland') },
};

export default function PrivateLenderGoldCoastRedirect() {
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${NEW_ARTICLE_PATH}`} />
      <section className="py-24 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">This page has moved</h1>
          <p className="text-lg text-gray-600 mb-8">
            You are being taken to our Queensland private lender guide. If nothing happens, use the
            link below.
          </p>
          <Link
            href={NEW_ARTICLE_PATH}
            className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-primary-700 hover:bg-primary-800 rounded-lg shadow-md transition-colors"
          >
            Continue to the guide
          </Link>
        </div>
      </section>
    </>
  );
}
