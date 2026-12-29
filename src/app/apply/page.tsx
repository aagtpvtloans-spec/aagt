import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StructuredData } from '@/components/common/StructuredData';
import ApplicationForm from '@/components/forms/ApplicationForm';
import { FullApplicationFormLink } from '@/components/forms/FullApplicationFormLink';
import { FullApplicationFormNote } from '@/components/forms/FullApplicationFormNote';
import { AppConfig } from '@/utils/AppConfig';
import { breadcrumbSchema } from '@/utils/structuredData';

export const metadata: Metadata = {
  title: 'Loan Application',
  description: `Apply online for business or investment funding from ${AppConfig.loanRange.label}. One short form, assessment within 2 hours, minimal documentation.`,
  keywords:
    'loan application, business loan form, apply for business funding, private loan application Australia',
  alternates: { canonical: '/apply' },
};

export default function ApplyPage() {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Loan Application', url: '/apply' },
  ];

  return (
    <>
      <StructuredData data={breadcrumbSchema(breadcrumbs)} />

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Quick Loan Application</h1>
            <p className="text-2xl text-gray-600">Complete this form for a</p>
            <p className="text-2xl font-bold text-green-600">response within 2 hours</p>
          </div>

          <div className="mb-10 rounded-xl border border-gray-200 bg-gray-50 p-6 text-center">
            <div className="flex justify-center">
              <FullApplicationFormLink className="w-full max-w-md sm:w-auto" />
            </div>
            <div className="mt-4 text-left sm:text-center">
              <FullApplicationFormNote />
            </div>
          </div>

          <Suspense fallback={<div className="text-center py-8">Loading application form...</div>}>
            <ApplicationForm />
          </Suspense>
        </div>
      </section>
    </>
  );
}
