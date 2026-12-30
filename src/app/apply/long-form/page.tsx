import type { Metadata } from 'next';
import { Great_Vibes } from 'next/font/google';
import { StructuredData } from '@/components/common/StructuredData';
import LongFormApplication from '@/components/forms/long-form/LongFormApplication';
import { AppConfig } from '@/utils/AppConfig';
import { breadcrumbSchema } from '@/utils/structuredData';

const signatureFont = Great_Vibes({ subsets: ['latin'], weight: '400' });

export const metadata: Metadata = {
  title: 'Long Form Application',
  description: `Complete the full online loan application for companies, trusts and incorporated entities. AAGT Private Loans responds ${AppConfig.responseTime}.`,
  keywords:
    'long form loan application, full business loan application, private lender application Australia, company loan application',
  alternates: { canonical: '/apply/long-form' },
};

export default function LongFormApplicationPage() {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Long Form Application', url: '/apply/long-form' },
  ];

  return (
    <>
      <StructuredData data={breadcrumbSchema(breadcrumbs)} />

      <section className="py-12 sm:py-16">
        <span className={`${signatureFont.className} hidden`} aria-hidden="true">
          Signature
        </span>
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900">Long Form Application</h1>
            <p className="text-lg leading-relaxed text-gray-600">
              Complete this online application if you are applying for a company, trust or other
              incorporated entity and want to submit a full file. Brokers are welcome to submit this
              form on behalf of a client. AAGT will respond within 2 hours.
            </p>
          </div>

          <LongFormApplication />
        </div>
      </section>
    </>
  );
}
