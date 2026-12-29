import type { Metadata } from 'next';
import { StructuredData } from '@/components/common/StructuredData';
import { FULL_APPLICATION_FORM_PATH } from '@/components/forms/FullApplicationFormLink';
import { AppConfig } from '@/utils/AppConfig';
import { getAssetPath } from '@/utils/Helpers';
import { breadcrumbSchema } from '@/utils/structuredData';

export const metadata: Metadata = {
  title: 'Long Form Application',
  description: `Download the full loan application for companies, trusts and incorporated entities. Complete it in Adobe Acrobat Reader, then email it to ${AppConfig.name}. Approval within 2 hours.`,
  keywords:
    'long form loan application, full business loan application PDF, private lender application Australia, company loan application',
  alternates: { canonical: '/apply/long-form' },
};

const textLinkClass =
  'font-semibold text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 rounded-sm';

const adobeReaderLinks = [
  {
    href: 'https://apps.apple.com/app/adobe-acrobat-reader-pdf-maker/id469337564',
    label: 'App Store',
  },
  {
    href: 'https://play.google.com/store/apps/details?id=com.adobe.reader',
    label: 'Google Play',
  },
  {
    href: 'https://get.adobe.com/reader/',
    label: 'desktop',
  },
] as const;

const steps = [
  {
    title: 'Download and complete the form',
    body: (
      <>
        Download the form, then complete it in the free{' '}
        <a
          href="https://get.adobe.com/reader/"
          target="_blank"
          rel="noopener"
          className={textLinkClass}
        >
          Adobe Acrobat Reader
        </a>{' '}
        app. Use the next and previous arrows to move between fields.
      </>
    ),
  },
  {
    title: 'Initial and sign',
    body: 'Initial each page’s initial boxes and sign in the signature boxes. Draw your signature or type your name.',
  },
  {
    title: 'Email the completed form',
    body: (
      <>
        Email the completed form to{' '}
        <a href={`mailto:${AppConfig.email}`} className={textLinkClass}>
          {AppConfig.email}
        </a>{' '}
        and we’ll be in touch. Approval within 2 hours.
      </>
    ),
  },
];

export default function LongFormApplicationPage() {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Long Form Application', url: '/apply/long-form' },
  ];
  const pdfHref = getAssetPath(FULL_APPLICATION_FORM_PATH);

  return (
    <>
      <StructuredData data={breadcrumbSchema(breadcrumbs)} />

      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Long Form Application</h1>
            <p className="text-lg text-gray-600 leading-relaxed">
              Use this complete application if you are applying for a company, trust or other
              incorporated entity and want to submit a full file. A complete application helps us
              assess the loan faster. Brokers are welcome to submit this form on behalf of a client.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 sm:p-8 text-center mb-6">
            <a
              href={pdfHref}
              download="aagt-loan-application-form.pdf"
              className="inline-flex w-full sm:w-auto items-center justify-center px-8 py-4 text-lg font-medium text-white bg-[#556B2F] hover:bg-[#455826] rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Download the Application Form (PDF)
            </a>
            <p className="mt-4">
              <a href={pdfHref} className={`inline-flex items-center gap-2 ${textLinkClass}`}>
                View the form in your browser
              </a>
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">How to fill in the form</h2>
            <ol className="list-decimal space-y-4 pl-5 text-gray-600 leading-relaxed">
              <li>
                Recommended: install the free Adobe Acrobat Reader app (
                {adobeReaderLinks.map((link, index) => (
                  <span key={link.href}>
                    {index > 0 ? (index === adobeReaderLinks.length - 1 ? ', or ' : ', ') : null}
                    <a href={link.href} target="_blank" rel="noopener" className={textLinkClass}>
                      {link.label}
                    </a>
                  </span>
                ))}
                ).
              </li>
              <li>
                On iPhone or iPad: tap Download, then open the file in Acrobat Reader (or the Files
                app). Tap into each box to type, use the next and previous arrows to move between
                boxes, then draw or type your signature and initial each box.
              </li>
              <li>
                On a computer: download the form, open it in Adobe Acrobat Reader, click into each
                box to type, then draw or type your signature and initial each box.
              </li>
              <li>
                Save the completed form and email it to{' '}
                <a href={`mailto:${AppConfig.email}`} className={textLinkClass}>
                  {AppConfig.email}
                </a>
                .
              </li>
            </ol>
            <p className="mt-4 text-gray-600 leading-relaxed">
              Safari’s built-in preview can’t fill in forms. Download the PDF and open it in Acrobat
              Reader or the Files app instead.
            </p>
          </div>

          <ol className="space-y-6">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <span
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-lg font-bold text-white"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Step {index + 1}: {step.title}
                  </h2>
                  <p className="text-gray-600 leading-relaxed">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
