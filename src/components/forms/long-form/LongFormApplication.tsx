'use client';

import { AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AppConfig } from '@/utils/AppConfig';
import { buildLongFormEmailData } from './emailPayload';
import { downloadPdf, fillApplicationPdf } from './fillPdf';
import { SignaturePad } from './SignaturePad';
import { DECLARATION_STATEMENTS, FORM_STEPS } from './steps';
import type { FieldDef, LongFormDraft, SignatureValue } from './types';
import { emptySignature, STORAGE_KEY } from './types';

const inputClass =
  'w-full min-h-12 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200';
const labelClass = 'block text-sm font-medium text-gray-700 mb-2';
const oliveButtonClass =
  'inline-flex min-h-12 w-full sm:w-auto items-center justify-center px-8 py-4 text-lg font-medium text-white bg-[#556B2F] hover:bg-[#455826] rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

const SUBMIT_ERROR =
  "Sorry, your application didn't send. Please try again, or download a copy and email it to aagtpvtloans@gmail.com.";

const todayIso = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Brisbane',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const emptyDraft = (): LongFormDraft => ({
  step: 0,
  values: { applicationDate: todayIso() },
  signatures: {},
});

const signatureValue = (draft: LongFormDraft, id: string): SignatureValue =>
  draft.signatures[id] ?? emptySignature();

const hasSignature = (value: SignatureValue | undefined) =>
  Boolean(value?.pngDataUrl || value?.typedName.trim());

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (value: string) => void;
}) {
  if (field.type === 'yesno') {
    return (
      <fieldset>
        <legend className={labelClass}>
          {field.label}
          {field.required ? ' *' : ''}
        </legend>
        <div className="flex gap-3">
          {['yes', 'no'].map((option) => (
            <label
              key={option}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-gray-300 px-4"
            >
              <input
                type="radio"
                name={field.id}
                value={option}
                checked={value === option}
                onChange={() => onChange(option)}
                className="mr-2 h-5 w-5"
              />
              {option === 'yes' ? 'Yes' : 'No'}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  const common = {
    id: field.id,
    name: field.id,
    value,
    required: field.required,
    autoComplete: field.autoComplete,
    placeholder: field.placeholder,
    className: `${inputClass} border-gray-300`,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => onChange(event.target.value),
  };

  return (
    <div>
      <label htmlFor={field.id} className={labelClass}>
        {field.label}
        {field.required ? ' *' : ''}
      </label>
      {field.type === 'textarea' ? (
        <textarea {...common} rows={3} />
      ) : (
        <input
          {...common}
          type={
            field.type === 'currency' || field.type === 'number'
              ? 'text'
              : field.type === 'tel'
                ? 'tel'
                : field.type
          }
          inputMode={
            field.type === 'currency' || field.type === 'number'
              ? 'decimal'
              : field.type === 'tel'
                ? 'tel'
                : undefined
          }
        />
      )}
      {field.hint && <p className="mt-2 text-xs text-gray-600">{field.hint}</p>}
    </div>
  );
}

export default function LongFormApplication() {
  const [draft, setDraft] = useState<LongFormDraft>(emptyDraft);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LongFormDraft;
        if (parsed?.values) setDraft({ ...emptyDraft(), ...parsed });
      }
    } catch {
      // Ignore unreadable saved progress.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || submitted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  }, [draft, hydrated, submitted]);

  const step = FORM_STEPS[draft.step] ?? FORM_STEPS[0];
  const progress = Math.round(((draft.step + 1) / FORM_STEPS.length) * 100);

  const setValue = (id: string, value: string) =>
    setDraft((current) => ({ ...current, values: { ...current.values, [id]: value } }));

  const setSignature = (id: string, value: SignatureValue) =>
    setDraft((current) => ({
      ...current,
      signatures: { ...current.signatures, [id]: value },
    }));

  const missingRequired = useMemo(() => {
    if (!step) return [];
    return step.fields.filter((field) => field.required && !draft.values[field.id]?.trim());
  }, [draft.values, step]);

  const goTo = (next: number) => {
    setError('');
    setDraft((current) => ({ ...current, step: next }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (missingRequired.length > 0) {
      setError(`Please complete: ${missingRequired.map((field) => field.label).join(', ')}.`);
      return;
    }
    goTo(Math.min(draft.step + 1, FORM_STEPS.length - 1));
  };

  const clearForm = () => {
    if (!window.confirm('Clear this form and delete the saved progress?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setDraft(emptyDraft());
    setSubmitted(false);
    setPdfBytes(null);
    setError('');
  };

  const validateDeclarations = () => {
    if (!draft.values.signatoryFullName?.trim()) {
      return 'Enter the print name of the corporate signatory.';
    }
    if (
      !hasSignature(draft.signatures.corpInitials) ||
      !hasSignature(draft.signatures.director1Initials)
    ) {
      return 'Add initials for the corporate signatory and director / guarantor 1.';
    }
    if (
      !hasSignature(draft.signatures.corpSignature) ||
      !hasSignature(draft.signatures.director1Signature) ||
      !hasSignature(draft.signatures.bpdApplicantSignature) ||
      !hasSignature(draft.signatures.privacyBorrower1Signature)
    ) {
      return 'Sign the corporate declaration, director declaration, business purpose declaration and privacy consent.';
    }
    if (draft.values.agreeToTerms !== 'yes') {
      return 'Please agree to the Terms and Conditions and Privacy Policy.';
    }
    return '';
  };

  const handleSubmit = async () => {
    const problem = validateDeclarations();
    if (problem) {
      setError(problem);
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      const bytes = await fillApplicationPdf(draft);
      setPdfBytes(bytes);
      const { submitForm } = await import('@/lib/form-handler');
      const result = await submitForm({
        kind: 'long-application',
        data: await buildLongFormEmailData(draft),
      });
      if (result?.success !== true) {
        setError(SUBMIT_ERROR);
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError(SUBMIT_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!step) return null;

  if (submitted) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-lg sm:p-8">
        <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
          ✓
        </div>
        <h2 className="mb-3 text-3xl font-bold text-gray-900">Thank you for your application</h2>
        <p className="mb-6 text-lg text-gray-600">AAGT will respond within 2 hours.</p>
        {pdfBytes && (
          <button
            type="button"
            className={oliveButtonClass}
            onClick={() => downloadPdf(pdfBytes, 'aagt-long-form-application.pdf')}
          >
            Download a copy of your application
          </button>
        )}
        <p className="mt-6 text-sm text-gray-600">
          Need to reach us sooner? Call {AppConfig.phone} or email {AppConfig.email}.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-lg sm:p-8">
      <div className="mb-6">
        <div className="mb-2 flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Step {draft.step + 1} of {FORM_STEPS.length}: {step.title}
          </p>
          <button
            type="button"
            onClick={clearForm}
            className="min-h-11 self-start font-semibold text-primary-700 hover:underline sm:self-auto"
          >
            Clear form
          </button>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
          <div className="h-full bg-[#556B2F]" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Progress is saved on this device if you leave the page.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
            <p className="font-medium">{error}</p>
          </div>
          {pdfBytes && (
            <button
              type="button"
              className={`${oliveButtonClass} mt-4`}
              onClick={() => downloadPdf(pdfBytes, 'aagt-long-form-application.pdf')}
            >
              Download a copy of your application
            </button>
          )}
        </div>
      )}

      <h2 className="mb-2 text-2xl font-bold text-gray-900">{step.title}</h2>
      {step.intro && <p className="mb-6 text-gray-600">{step.intro}</p>}

      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.step === FORM_STEPS.length - 1) void handleSubmit();
          else handleNext();
        }}
      >
        {step.fields.map((field) => (
          <FieldInput
            key={field.id}
            field={field}
            value={draft.values[field.id] || ''}
            onChange={(value) => setValue(field.id, value)}
          />
        ))}

        {step.id === 'declarations' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <h3 className="mb-3 text-lg font-semibold text-gray-900">
                Please initial each statement
              </h3>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-700">
                {DECLARATION_STATEMENTS.map((statement) => (
                  <li key={statement}>{statement}</li>
                ))}
              </ol>
            </div>
            <SignaturePad
              id="corpInitials"
              label="Corporate signatory initials"
              compact
              required
              value={signatureValue(draft, 'corpInitials')}
              onChange={(value) => setSignature('corpInitials', value)}
            />
            <SignaturePad
              id="director1Initials"
              label="Director / guarantor 1 initials"
              compact
              required
              value={signatureValue(draft, 'director1Initials')}
              onChange={(value) => setSignature('director1Initials', value)}
            />
            <SignaturePad
              id="director2Initials"
              label="Director / guarantor 2 initials (if applicable)"
              compact
              value={signatureValue(draft, 'director2Initials')}
              onChange={(value) => setSignature('director2Initials', value)}
            />

            <SignaturePad
              id="corpSignature"
              label="Signature for corporate borrower"
              required
              value={signatureValue(draft, 'corpSignature')}
              onChange={(value) => setSignature('corpSignature', value)}
            />
            <SignaturePad
              id="director1Signature"
              label="Director / guarantor 1 signature"
              required
              value={signatureValue(draft, 'director1Signature')}
              onChange={(value) => setSignature('director1Signature', value)}
            />
            <SignaturePad
              id="director2Signature"
              label="Director / guarantor 2 signature (if applicable)"
              value={signatureValue(draft, 'director2Signature')}
              onChange={(value) => setSignature('director2Signature', value)}
            />

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-gray-800">
              <h3 className="mb-2 font-semibold">Business purpose declaration</h3>
              <p>
                The credit is to be applied wholly or predominantly for business or investment
                purposes. Do not sign unless this is the case.
              </p>
            </div>
            <SignaturePad
              id="bpdApplicantSignature"
              label="Business purpose declaration: applicant signature"
              required
              value={signatureValue(draft, 'bpdApplicantSignature')}
              onChange={(value) => setSignature('bpdApplicantSignature', value)}
            />
            <SignaturePad
              id="bpdGuarantor1Signature"
              label="Business purpose declaration: guarantor 1 signature"
              value={signatureValue(draft, 'bpdGuarantor1Signature')}
              onChange={(value) => setSignature('bpdGuarantor1Signature', value)}
            />
            <SignaturePad
              id="bpdGuarantor2Signature"
              label="Business purpose declaration: guarantor 2 signature (if applicable)"
              value={signatureValue(draft, 'bpdGuarantor2Signature')}
              onChange={(value) => setSignature('bpdGuarantor2Signature', value)}
            />

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
              <h3 className="mb-2 font-semibold text-gray-900">
                Privacy Act 1988 and general consent
              </h3>
              <p>
                By signing, you consent to AAGT collecting, using and disclosing personal
                information to assess this application, including with credit reporting agencies and
                advisers, as described in the Privacy Policy.
              </p>
            </div>
            <SignaturePad
              id="privacyBorrower1Signature"
              label="Privacy consent: applicant signature"
              required
              value={signatureValue(draft, 'privacyBorrower1Signature')}
              onChange={(value) => setSignature('privacyBorrower1Signature', value)}
            />
            <SignaturePad
              id="privacyBorrower2Signature"
              label="Privacy consent: guarantor 1 signature"
              value={signatureValue(draft, 'privacyBorrower2Signature')}
              onChange={(value) => setSignature('privacyBorrower2Signature', value)}
            />
            <SignaturePad
              id="privacyBorrower3Signature"
              label="Privacy consent: guarantor 2 signature (if applicable)"
              value={signatureValue(draft, 'privacyBorrower3Signature')}
              onChange={(value) => setSignature('privacyBorrower3Signature', value)}
            />

            <label className="flex min-h-12 items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={draft.values.agreeToTerms === 'yes'}
                onChange={(event) => setValue('agreeToTerms', event.target.checked ? 'yes' : '')}
                className="mt-1 h-6 w-6 flex-shrink-0"
              />
              <span>
                I agree to the{' '}
                <Link
                  href="/terms-and-conditions"
                  className="inline-flex min-h-11 items-center text-primary-700 underline"
                >
                  Terms and Conditions
                </Link>{' '}
                and{' '}
                <Link
                  href="/privacy-policy"
                  className="inline-flex min-h-11 items-center text-primary-700 underline"
                >
                  Privacy Policy
                </Link>
                . *
              </span>
            </label>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-4 sm:flex-row">
          {draft.step > 0 && (
            <button
              type="button"
              onClick={() => goTo(draft.step - 1)}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-primary-700 px-6 py-3 font-medium text-primary-700 sm:w-auto"
            >
              Back
            </button>
          )}
          {draft.step < FORM_STEPS.length - 1 ? (
            <button type="button" onClick={handleNext} className={oliveButtonClass}>
              Continue
            </button>
          ) : (
            <button type="submit" disabled={isSubmitting} className={oliveButtonClass}>
              {isSubmitting ? 'Submitting your application...' : 'Submit Long Form Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
