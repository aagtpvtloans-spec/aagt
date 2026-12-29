import type { Metadata } from 'next';
import { Great_Vibes } from 'next/font/google';
import { StructuredData } from '@/components/common/StructuredData';
import { FULL_APPLICATION_FORM_PATH } from '@/components/forms/FullApplicationFormLink';
import LongFormApplication from '@/components/forms/long-form/LongFormApplication';
import { AppConfig } from '@/utils/AppConfig';
import { getAssetPath } from '@/utils/Helpers';
import { breadcrumbSchema } from '@/utils/structuredData';

const signatureFont = Great_Vibes({ subsets: ['latin'], weight: '400' });

export const metadata: Metadata = {
  title: 'Long Form Application',
  description: `Complete the full online loan application for companies, trusts and incorporated entities. AAGT Private Loans responds ${AppConfig.responseTime}.`,
  keywords:
    'long form loan application, full business loan application, private lender application Australia, company loan application',
  alternates: { canonical: '/apply/long-form' },
};

const textLinkClass =
  'font-semibold text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 rounded-sm';

export default function LongFormApplicationPage() {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Long Form Application', url: '/apply/long-form' },
  ];
  const pdfHref = getAssetPath(FULL_APPLICATION_FORM_PATH);

  return (
    <>
      <StructuredData data={breadcrumbSchema(breadcrumbs)} />

      <section className="py-12 sm:py-20">
        <span className={`${signatureFont.className} hidden`} aria-hidden="true">
          Signature
        </span>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900">Long Form Application</h1>
            <p className="text-lg leading-relaxed text-gray-600">
              Complete this online application if you are applying for a company, trust or other
              incorporated entity and want to submit a full file. Brokers are welcome to submit this
              form on behalf of a client. AAGT will respond within 2 hours.
            </p>
          </div>

          <LongFormApplication />

          <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50 p-6">
            <h2 className="mb-3 text-xl font-semibold text-gray-900">Prefer the PDF form?</h2>
            <p className="mb-4 text-gray-600">
              Download the PDF, open it in Adobe Acrobat Reader, complete the fields, then email it
              to{' '}
              <a href={`mailto:${AppConfig.email}`} className={textLinkClass}>
                {AppConfig.email}
              </a>
              . Safari’s built-in preview cannot fill in forms.
            </p>
            <a
              href={pdfHref}
              download="aagt-loan-application-form.pdf"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-[#556B2F] px-6 py-3 font-medium text-[#556B2F] sm:w-auto"
            >
              Download the Application Form (PDF)
            </a>
            <p className="mt-4">
              <a href={pdfHref} className={textLinkClass}>
                View the form in your browser
              </a>
            </p>
            <p className="mt-4 text-sm text-gray-600">
              Acrobat Reader:{' '}
              <a
                href="https://apps.apple.com/app/adobe-acrobat-reader-pdf-maker/id469337564"
                className={textLinkClass}
              >
                App Store
              </a>
              {', '}
              <a
                href="https://play.google.com/store/apps/details?id=com.adobe.reader"
                className={textLinkClass}
              >
                Google Play
              </a>
              {', '}
              <a href="https://get.adobe.com/reader/" className={textLinkClass}>
                desktop
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
