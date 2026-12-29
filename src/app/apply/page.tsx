import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { StructuredData } from '@/components/common/StructuredData';
import ApplicationForm from '@/components/forms/ApplicationForm';
import { AppConfig } from '@/utils/AppConfig';
import { breadcrumbSchema } from '@/utils/structuredData';

export const metadata: Metadata = {
  title: 'Short Form Application',
  description: `Apply online for business or investment funding from ${AppConfig.loanRange.label}. One short form, assessment within 2 hours, minimal documentation.`,
  keywords:
    'loan application, business loan form, apply for business funding, private loan application Australia',
  alternates: { canonical: '/apply' },
};

export default function ApplyPage() {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Short Form Application', url: '/apply' },
  ];

  return (
    <>
      <StructuredData data={breadcrumbSchema(breadcrumbs)} />

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Short Form Application</h1>
            <p className="text-2xl text-gray-600">Complete this form for a</p>
            <p className="text-2xl font-bold text-green-600">response within 2 hours</p>
          </div>

          <Suspense fallback={<div className="text-center py-8">Loading application form...</div>}>
            <ApplicationForm />
          </Suspense>

          <p className="mt-10 text-center text-sm text-gray-600">
            Prefer to submit a full application?{' '}
            <Link
              href="/apply/long-form"
              className="font-semibold text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 rounded-sm"
            >
              Go to the Long Form Application
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
