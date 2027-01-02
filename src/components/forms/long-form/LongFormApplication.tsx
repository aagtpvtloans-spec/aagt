'use client';

import { AlertCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AppConfig } from '@/utils/AppConfig';
import {
  AU_DATE_PLACEHOLDER,
  isCompleteAuDate,
  maskAuDate,
  toAuDate,
  todayAuDate,
} from '@/utils/auDate';
import { getAssetPath } from '@/utils/Helpers';
import { downloadBlob, FILLED_FORM_FILENAME } from './downloadBlob';
import {
  buildLongFormEmailData,
  buildLongFormSummary,
  longFormAttachmentName,
  longFormSummaryText,
} from './emailPayload';
import { fillApplicationPdf } from './fillPdf';
import { FORM_PAGES, type FormPage, type PageSection, pageFields } from './pages';
import { SignaturePad } from './SignaturePad';
import type { FieldDef, LongFormDraft, SignatureValue } from './types';
import { emptySignature, STORAGE_KEY } from './types';

const inputClass =
  'box-border w-full min-w-0 max-w-full min-h-11 scroll-mt-28 border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500';
const dateInputClass = `${inputClass} long-form-date-input block appearance-none`;
const oliveButtonClass =
  'inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#556B2F] px-6 py-3 text-base font-medium text-white shadow-md hover:bg-[#455826] focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto';

const SUBMIT_ERROR =
  "Sorry, your application didn't send. Please try again, or download a copy and email it to aagtpvtloans@gmail.com.";

const NARROW_ORDER_CLASS: Record<number, string> = {
  1: 'max-md:order-1',
  2: 'max-md:order-2',
  3: 'max-md:order-3',
  4: 'max-md:order-4',
  5: 'max-md:order-5',
  6: 'max-md:order-6',
  7: 'max-md:order-7',
  8: 'max-md:order-8',
  9: 'max-md:order-9',
  10: 'max-md:order-10',
  11: 'max-md:order-11',
  12: 'max-md:order-12',
  13: 'max-md:order-[13]',
  14: 'max-md:order-[14]',
  15: 'max-md:order-[15]',
  16: 'max-md:order-[16]',
  17: 'max-md:order-[17]',
  18: 'max-md:order-[18]',
  19: 'max-md:order-[19]',
  20: 'max-md:order-[20]',
};

const narrowOrderClass = (order?: number) => (order ? (NARROW_ORDER_CLASS[order] ?? '') : '');

const DATE_FIELD_IDS = [
  'applicationDate',
  'dateOfIncorporation',
  'd1Dob',
  'd2Dob',
  'bpdDate1',
  'bpdDate2',
  'bpdDate3',
  'privacyDate1',
  'privacyDate2',
  'privacyDate3',
] as const;

const withEntityName = (values: Record<string, string>) => ({
  ...values,
  signatoryName: values.director1Name || '',
  signatoryFullName: values.borrowingEntity || '',
  bpdApplicantName: values.borrowingEntity || '',
  privacyName1: values.borrowingEntity || '',
  bpdGuarantor1Name: values.director1Name || '',
  privacyName2: values.director1Name || '',
  bpdGuarantor2Name: values.director2Name || '',
  privacyName3: values.director2Name || '',
});

const withAuDates = (values: Record<string, string>) => {
  const next: Record<string, string> = {
    ...withEntityName(values),
    applicationDate: todayAuDate(),
  };
  for (const id of DATE_FIELD_IDS) {
    if (id === 'applicationDate' || !next[id]) continue;
    next[id] = toAuDate(next[id]);
  }
  return next;
};

const emptyDraft = (): LongFormDraft => ({
  step: 0,
  values: { applicationDate: todayAuDate() },
  signatures: {},
});

const signatureValue = (draft: LongFormDraft, id: string): SignatureValue =>
  draft.signatures[id] ?? emptySignature();

const hasSignature = (value: SignatureValue | undefined) =>
  Boolean(value?.pngDataUrl || value?.typedName.trim());

const DEFAULT_SAVED_VALUE_KEYS = new Set(['applicationDate']);

const clampStep = (step: number) => Math.min(Math.max(step || 0, 0), FORM_PAGES.length - 1);

const restoreDraft = (parsed: LongFormDraft): LongFormDraft => ({
  ...emptyDraft(),
  ...parsed,
  values: withAuDates(parsed.values),
  signatures: parsed.signatures ?? {},
  step: clampStep(parsed.step),
});

const hasMeaningfulSavedProgress = (saved: LongFormDraft) => {
  if (saved.step > 0) return true;
  if (Object.values(saved.signatures).some((signature) => hasSignature(signature))) return true;
  return Object.entries(saved.values).some(
    ([key, value]) => !DEFAULT_SAVED_VALUE_KEYS.has(key) && Boolean(value?.trim())
  );
};

function FieldControl({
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
      <fieldset className="min-h-11">
        <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-600">
          {field.label}
          {field.required ? ' *' : ''}
        </legend>
        <div className="flex gap-4">
          {['yes', 'no'].map((option) => (
            <label key={option} className="inline-flex min-h-11 items-center gap-2 text-sm">
              <input
                type="radio"
                name={field.id}
                checked={value === option}
                onChange={() => onChange(option)}
                className="h-4 w-4"
              />
              {option === 'yes' ? 'YES' : 'NO'}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <label className="block" htmlFor={field.id}>
      <span
        className={`mb-1 block text-xs font-semibold tracking-wide text-gray-600 ${
          field.preserveCase ? '' : 'uppercase'
        }`}
      >
        {field.label}
        {field.required ? ' *' : ''}
      </span>
      {field.type === 'textarea' ? (
        <textarea
          id={field.id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          readOnly={field.readOnly}
          rows={3}
          className={`${inputClass} ${field.readOnly ? 'bg-gray-50 text-gray-800' : ''}`}
        />
      ) : field.type === 'date' ? (
        <input
          id={field.id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={AU_DATE_PLACEHOLDER}
          maxLength={10}
          value={value}
          onChange={(event) => onChange(maskAuDate(event.target.value))}
          className={dateInputClass}
        />
      ) : (
        <input
          id={field.id}
          type={field.type === 'currency' || field.type === 'number' ? 'text' : field.type}
          inputMode={field.type === 'currency' || field.type === 'number' ? 'decimal' : undefined}
          value={value}
          readOnly={field.readOnly}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} ${field.type === 'currency' ? 'text-right' : ''} ${
            field.readOnly ? 'bg-gray-50 text-gray-800' : ''
          }`}
        />
      )}
      {field.hint && <span className="mt-1 block text-xs text-gray-500">{field.hint}</span>}
    </label>
  );
}

function AmountInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
      <span className="flex items-center border border-gray-300 bg-white">
        <span className="px-2 text-sm text-gray-500">$</span>
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-11 w-full border-0 px-2 py-2 text-right text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </span>
    </label>
  );
}

export default function LongFormApplication() {
  const [draft, setDraft] = useState<LongFormDraft>(emptyDraft);
  const [hydrated, setHydrated] = useState(false);
  const [savedDraft, setSavedDraft] = useState<LongFormDraft | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const pageTopRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<{ mode: 'top' } | { mode: 'field'; id: string } | null>(null);
  const [scrollTick, setScrollTick] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LongFormDraft;
        if (parsed?.values) {
          const restored = restoreDraft(parsed);
          if (hasMeaningfulSavedProgress(restored)) {
            // Always open on page one. Keep the saved draft until the visitor
            // chooses to continue or start a new application.
            setSavedDraft(restored);
          }
        }
      }
    } catch {
      // Ignore unreadable saved progress.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    // Pause autosave while a resume prompt is showing so page-one edits cannot
    // overwrite the saved application.
    if (!hydrated || submitted || savedDraft) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  }, [draft, hydrated, submitted, savedDraft]);

  const page = FORM_PAGES[draft.step] ?? FORM_PAGES[0];
  const progress = Math.round(((draft.step + 1) / FORM_PAGES.length) * 100);

  const setValue = (id: string, value: string) =>
    setDraft((current) => ({
      ...current,
      values: withEntityName({ ...current.values, [id]: value }),
    }));

  useLayoutEffect(() => {
    if (scrollTick === 0) return;
    const pending = pendingScroll.current;
    if (!pending) return;

    const applyScroll = () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      if (pending.mode === 'top') {
        pageTopRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
        return;
      }
      const target = document.getElementById(pending.id);
      target?.scrollIntoView({ block: 'center', behavior: 'auto' });
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
    };

    applyScroll();
    const frame = window.requestAnimationFrame(applyScroll);
    const timer = window.setTimeout(() => {
      applyScroll();
      if (pendingScroll.current === pending) pendingScroll.current = null;
    }, 80);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [scrollTick]);

  const setSignature = (id: string, value: SignatureValue) =>
    setDraft((current) => ({
      ...current,
      signatures: { ...current.signatures, [id]: value },
    }));

  const invalidDates = (current: FormPage) =>
    pageFields(current).filter((field) => {
      const value = draft.values[field.id]?.trim() || '';
      return field.type === 'date' && value !== '' && !isCompleteAuDate(value);
    });

  const invalidEmails = (current: FormPage) =>
    pageFields(current).filter((field) => {
      const value = draft.values[field.id]?.trim() || '';
      return field.type === 'email' && value !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    });

  const goTo = (next: number) => {
    // iPhone Safari can lock scrolling if the page shrinks while the view is
    // still near the bottom. Move to the current page top before swapping pages.
    pageTopRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    pendingScroll.current = { mode: 'top' };
    flushSync(() => {
      setError('');
      setDraft((current) => ({ ...current, step: next }));
      setScrollTick((tick) => tick + 1);
    });
  };

  const jumpTo = (step: number, targetId: string, message: string) => {
    pageTopRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    pendingScroll.current = { mode: 'field', id: targetId };
    flushSync(() => {
      setError(message);
      setDraft((current) => ({ ...current, step }));
      setScrollTick((tick) => tick + 1);
    });
  };

  const handleNext = () => {
    if (!page) return;
    const badDates = invalidDates(page);
    if (badDates.length > 0) {
      jumpTo(
        draft.step,
        badDates[0]?.id || '',
        `Enter ${badDates.map((field) => field.label).join(', ')} as DD/MM/YYYY.`
      );
      return;
    }
    const badEmails = invalidEmails(page);
    if (badEmails.length > 0) {
      jumpTo(
        draft.step,
        badEmails[0]?.id || '',
        `Enter a valid email address for ${badEmails.map((field) => field.label).join(', ')}.`
      );
      return;
    }
    goTo(Math.min(draft.step + 1, FORM_PAGES.length - 1));
  };

  const continueSavedApplication = () => {
    if (!savedDraft) return;
    pageTopRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    pendingScroll.current = { mode: 'top' };
    flushSync(() => {
      setError('');
      setDraft(savedDraft);
      setSavedDraft(null);
      setScrollTick((tick) => tick + 1);
    });
  };

  const startNewApplication = () => {
    if (!window.confirm('Start a new application and delete the saved progress?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setSavedDraft(null);
    setDraft(emptyDraft());
    setSubmitted(false);
    setPdfBytes(null);
    setError('');
  };

  const clearForm = () => {
    if (!window.confirm('Clear this form and delete the saved progress?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setSavedDraft(null);
    setDraft(emptyDraft());
    setSubmitted(false);
    setPdfBytes(null);
    setError('');
  };

  const submitProblem = () => {
    if (!draft.values.borrowingEntity?.trim()) {
      return {
        step: 0,
        targetId: 'borrowingEntity',
        message: 'Enter the borrowing entity full name.',
      };
    }
    if (!draft.values.mobilePhone?.trim()) {
      return { step: 0, targetId: 'mobilePhone', message: 'Enter the mobile phone number.' };
    }
    if (!draft.values.email?.trim()) {
      return { step: 0, targetId: 'email', message: 'Enter the email address.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.values.email.trim())) {
      return { step: 0, targetId: 'email', message: 'Enter a valid email address.' };
    }
    for (const [index, formPage] of FORM_PAGES.entries()) {
      const badDate = invalidDates(formPage)[0];
      if (badDate) {
        return {
          step: index,
          targetId: badDate.id,
          message: `Enter ${badDate.label} as DD/MM/YYYY.`,
        };
      }
      const badEmail = invalidEmails(formPage)[0];
      if (badEmail) {
        return {
          step: index,
          targetId: badEmail.id,
          message: `Enter a valid email address for ${badEmail.label}.`,
        };
      }
    }
    if (!hasSignature(draft.signatures.corpSignature)) {
      return {
        step: 1,
        targetId: 'corpSignature',
        message: 'Sign for the corporate borrower.',
      };
    }
    if (!hasSignature(draft.signatures.director1Signature)) {
      return {
        step: 3,
        targetId: 'director1Signature',
        message: 'Director / guarantor 1 must sign.',
      };
    }
    if (draft.values.agreeToTerms !== 'yes') {
      return {
        step: 4,
        targetId: 'agreeToTerms',
        message: 'Please agree to the Terms and Conditions and Privacy Policy.',
      };
    }
    return null;
  };

  const handleSubmit = async () => {
    const problem = submitProblem();
    if (problem) {
      jumpTo(problem.step, problem.targetId, problem.message);
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      const submission: LongFormDraft = {
        ...draft,
        values: withAuDates(draft.values),
      };
      const bytes = await fillApplicationPdf(submission);
      setPdfBytes(bytes);
      const { submitLongFormWithPdf } = await import('@/lib/form-handler');
      const summary = buildLongFormSummary(submission);
      const result = await submitLongFormWithPdf({
        summary,
        message: longFormSummaryText(summary),
        pdfBytes: bytes,
        filename: longFormAttachmentName(submission.values.borrowingEntity || ''),
        fallbackData: await buildLongFormEmailData(submission),
      });
      if (result?.success !== true) {
        setError(SUBMIT_ERROR);
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      setSavedDraft(null);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError(SUBMIT_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadFilledPdf = () => {
    if (!pdfBytes) return;
    downloadBlob(pdfBytes, FILLED_FORM_FILENAME);
  };

  if (!page) return null;

  if (submitted) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-lg sm:p-8">
        <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
          ✓
        </div>
        <h2 className="mb-3 text-3xl font-bold text-gray-900">Thank you for your application</h2>
        <p className="mb-6 text-lg text-gray-600">AAGT will respond within 2 hours.</p>
        {pdfBytes && (
          <button type="button" className={oliveButtonClass} onClick={downloadFilledPdf}>
            Download a copy of your application
          </button>
        )}
        <p className="mt-6 text-sm text-gray-600">
          Need to reach us sooner? Call {AppConfig.phone} or email {AppConfig.email}.
        </p>
      </div>
    );
  }

  const renderSection = (section: PageSection, index: number) => {
    if (section.kind === 'fields') {
      return (
        <section key={`${page.id}-fields-${index}`} className="border border-gray-800">
          {section.heading && (
            <h3 className="border-b border-gray-800 bg-gray-100 px-3 py-2 text-sm font-bold text-gray-900">
              {section.heading}
            </h3>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2">
            {section.cells.map((cell) => (
              <div
                key={cell.field.id}
                className={`min-w-0 border-b border-gray-300 p-3 md:border-r ${
                  cell.span === 2 ? 'md:col-span-2' : ''
                } ${narrowOrderClass(cell.narrowOrder)}`}
              >
                <FieldControl
                  field={cell.field}
                  value={
                    cell.field.id === 'signatoryName'
                      ? draft.values.director1Name || ''
                      : cell.field.id === 'signatoryFullName'
                        ? draft.values.borrowingEntity || ''
                        : draft.values[cell.field.id] || ''
                  }
                  onChange={(value) => setValue(cell.field.id, value)}
                />
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (section.kind === 'assets') {
      return (
        <section key={`${page.id}-assets`} className="border border-gray-800">
          <h3 className="bg-gray-200 px-3 py-2 text-center text-sm font-bold tracking-wide text-gray-900">
            {section.heading}
          </h3>
          <div className="divide-y divide-gray-300">
            {section.rows.map((row) => (
              <div
                key={`${row.label}-${row.value}`}
                className="grid grid-cols-1 gap-3 p-3 md:grid-cols-4"
              >
                <div className="block md:col-span-1">
                  <span className="mb-1 block text-xs font-semibold text-gray-600">
                    {row.label}
                  </span>
                  {row.address ? (
                    <textarea
                      aria-label={row.label}
                      value={draft.values[row.address] || ''}
                      onChange={(event) => setValue(row.address as string, event.target.value)}
                      rows={2}
                      className={inputClass}
                    />
                  ) : null}
                </div>
                {row.value && (
                  <AmountInput
                    id={row.value}
                    label="Estimated Value"
                    value={draft.values[row.value] || ''}
                    onChange={(value) => setValue(row.value as string, value)}
                  />
                )}
                {row.detail &&
                  (row.detailLabel === 'Debtors' || row.detailLabel === 'Personal Effects' ? (
                    <AmountInput
                      id={row.detail}
                      label={row.detailLabel}
                      value={draft.values[row.detail] || ''}
                      onChange={(value) => setValue(row.detail as string, value)}
                    />
                  ) : (
                    <label className="block" htmlFor={row.detail}>
                      <span className="mb-1 block text-xs font-semibold text-gray-600">
                        {row.detailLabel}
                      </span>
                      <input
                        id={row.detail}
                        value={draft.values[row.detail] || ''}
                        onChange={(event) => setValue(row.detail as string, event.target.value)}
                        className={inputClass}
                      />
                    </label>
                  ))}
                {row.owner && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-gray-600">
                      Registered Owner, Date Purchased, & Amount Paid
                    </span>
                    <input
                      value={draft.values[row.owner] || ''}
                      onChange={(event) => setValue(row.owner as string, event.target.value)}
                      className={inputClass}
                    />
                  </label>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (section.kind === 'liabilities') {
      return (
        <section key={`${page.id}-liabilities`} className="border border-gray-800">
          <h3 className="bg-gray-200 px-3 py-2 text-center text-sm font-bold tracking-wide text-gray-900">
            {section.heading}
          </h3>
          <div className="hidden grid-cols-5 gap-2 border-b border-gray-300 bg-gray-50 px-3 py-2 text-xs font-bold uppercase text-gray-700 md:grid">
            <span>Liabilities</span>
            <span>Original loan amt / credit limit</span>
            <span>Lender name(s)</span>
            <span>Outstanding amount</span>
            <span>Monthly payment</span>
          </div>
          <div className="divide-y divide-gray-300">
            {section.rows.map((row) => (
              <div key={row.prefix} className="grid grid-cols-1 gap-3 p-3 md:grid-cols-5">
                <p className="self-center text-sm font-semibold text-gray-800">{row.label}</p>
                <AmountInput
                  id={`${row.prefix}Limit`}
                  label="Original loan amt / credit limit"
                  value={draft.values[`${row.prefix}Limit`] || ''}
                  onChange={(value) => setValue(`${row.prefix}Limit`, value)}
                />
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-gray-600 md:sr-only">
                    Lender name(s)
                  </span>
                  <input
                    value={draft.values[`${row.prefix}Lender`] || ''}
                    onChange={(event) => setValue(`${row.prefix}Lender`, event.target.value)}
                    className={inputClass}
                  />
                </label>
                <AmountInput
                  id={`${row.prefix}Outstanding`}
                  label="Outstanding amount"
                  value={draft.values[`${row.prefix}Outstanding`] || ''}
                  onChange={(value) => setValue(`${row.prefix}Outstanding`, value)}
                />
                <AmountInput
                  id={`${row.prefix}Payment`}
                  label="Monthly payment"
                  value={draft.values[`${row.prefix}Payment`] || ''}
                  onChange={(value) => setValue(`${row.prefix}Payment`, value)}
                />
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (section.kind === 'text') {
      return (
        <section key={`${page.id}-text-${index}`} className="border border-gray-800 p-4">
          <h3 className="mb-2 text-sm font-bold text-gray-900">{section.heading}</h3>
          <p className="text-sm leading-relaxed text-gray-700">{section.body}</p>
        </section>
      );
    }

    if (section.kind === 'signLine') {
      const { signature, name, date, nameFirst, signatureFrom, nameFrom } = section.line;
      const shownSignature = signatureValue(draft, signatureFrom || signature.id);
      const nameField = (
        <FieldControl
          field={name}
          value={nameFrom ? draft.values[nameFrom] || '' : draft.values[name.id] || ''}
          onChange={(value) => setValue(name.id, value)}
        />
      );
      const dateField = (
        <FieldControl
          field={date}
          value={draft.values[date.id] || ''}
          onChange={(value) => setValue(date.id, value)}
        />
      );
      return (
        <section key={`${page.id}-signline-${signature.id}`} className="border border-gray-800 p-3">
          {nameFirst && <div className="mb-3">{nameField}</div>}
          {signatureFrom ? (
            <div
              id={signature.id}
              className="scroll-mt-28 rounded-xl border border-gray-200 bg-white p-4"
            >
              <p className="mb-3 text-sm font-medium text-gray-800">{signature.label}</p>
              {shownSignature.pngDataUrl ? (
                <Image
                  src={shownSignature.pngDataUrl}
                  alt={signature.label}
                  width={480}
                  height={96}
                  unoptimized
                  className="h-24 w-full rounded-lg border border-dashed border-gray-300 bg-white object-contain"
                />
              ) : (
                <p className="text-sm text-gray-600">
                  {nameFrom === 'director2Name' && !draft.values.director2Name?.trim()
                    ? 'Left blank because there is no Director 2.'
                    : 'This signature is copied from the earlier signing section.'}
                </p>
              )}
            </div>
          ) : (
            <SignaturePad
              id={signature.id}
              label={signature.label}
              compact={signature.compact}
              required={signature.required}
              value={signatureValue(draft, signature.id)}
              onChange={(value) => setSignature(signature.id, value)}
            />
          )}
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {!nameFirst && nameField}
            {dateField}
          </div>
        </section>
      );
    }

    return (
      <section key={`${page.id}-sign-${index}`} className="space-y-3 border border-gray-800 p-3">
        {section.heading && <h3 className="text-sm font-bold text-gray-900">{section.heading}</h3>}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {section.slots.map((slot) => (
            <SignaturePad
              key={slot.id}
              id={slot.id}
              label={slot.label}
              compact={slot.compact}
              required={slot.required}
              value={signatureValue(draft, slot.id)}
              onChange={(value) => setSignature(slot.id, value)}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-lg sm:p-6">
      {savedDraft && (
        <output className="mb-5 block rounded-lg border border-teal-200 bg-teal-50 p-4 text-left">
          <p className="text-base font-semibold text-gray-900">
            You have a saved application in progress
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">
            Your answers are saved on this device. Continue where you left off to restore them, or
            start a new application.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button type="button" className={oliveButtonClass} onClick={continueSavedApplication}>
              Continue where you left off
            </button>
            <button
              type="button"
              onClick={startNewApplication}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-primary-700 px-6 py-3 font-medium text-primary-700 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 sm:w-auto"
            >
              Start a new application
            </button>
          </div>
        </output>
      )}

      <div className="mb-5 flex flex-col items-center text-center">
        <Image
          src={getAssetPath('/images/aagt-blueberry-logo.png')}
          alt="AAGT Private Loans"
          width={160}
          height={79}
          className="mb-3 h-24 w-auto"
        />
        <p className="bg-gray-200 px-4 py-1 text-sm font-bold tracking-wide text-gray-900">
          BUSINESS/ INVESTMENT - LOAN APPLICATION
        </p>
      </div>

      <div ref={pageTopRef} className="mb-5 scroll-mt-28">
        <div className="mb-2 flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Page {draft.step + 1} of 5: {page.name}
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
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
            <p className="font-medium">{error}</p>
          </div>
          {pdfBytes && (
            <button
              type="button"
              className={`${oliveButtonClass} mt-4`}
              onClick={downloadFilledPdf}
            >
              Download a copy of your application
            </button>
          )}
        </div>
      )}

      {page.heading !== 'BUSINESS/ INVESTMENT - LOAN APPLICATION' &&
        page.heading !==
          (page.sections[0] && 'heading' in page.sections[0] ? page.sections[0].heading : '') && (
          <h2 className="mb-2 text-center text-lg font-bold text-gray-900">{page.heading}</h2>
        )}
      {page.intro && <p className="mb-4 text-sm leading-relaxed text-gray-700">{page.intro}</p>}

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.step === FORM_PAGES.length - 1) void handleSubmit();
          else handleNext();
        }}
      >
        {page.sections.map((section, index) => renderSection(section, index))}

        {page.id === 'page-5' && (
          <label className="flex min-h-12 items-start gap-3 text-sm text-gray-700">
            <input
              id="agreeToTerms"
              type="checkbox"
              checked={draft.values.agreeToTerms === 'yes'}
              onChange={(event) => setValue('agreeToTerms', event.target.checked ? 'yes' : '')}
              className="mt-1 h-6 w-6 flex-shrink-0 scroll-mt-28"
            />
            <span>
              I agree to the{' '}
              <Link href="/terms-and-conditions" className="text-primary-700 underline">
                Terms and Conditions
              </Link>{' '}
              and{' '}
              <Link href="/privacy-policy" className="text-primary-700 underline">
                Privacy Policy
              </Link>
              . *
            </span>
          </label>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          {draft.step > 0 && (
            <button
              type="button"
              onClick={() => goTo(draft.step - 1)}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-primary-700 px-6 py-3 font-medium text-primary-700 sm:w-auto"
            >
              Back
            </button>
          )}
          {draft.step < FORM_PAGES.length - 1 ? (
            <button key="continue" type="button" onClick={handleNext} className={oliveButtonClass}>
              Continue
            </button>
          ) : (
            <button key="submit" type="submit" disabled={isSubmitting} className={oliveButtonClass}>
              {isSubmitting ? 'Submitting your application...' : 'Submit Long Form Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
