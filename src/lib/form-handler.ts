import { AppConfig } from '@/utils/AppConfig';

/**
 * Submits site forms to Web3Forms, which relays them by email. The site is a
 * static export with no server, so this is the only delivery path.
 */
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/aagtpvtloans@gmail.com';
const FORMSUBMIT_MAX_BYTES = 10 * 1024 * 1024;

export type LongFormSummary = {
  borrowingEntity: string;
  directors: string;
  email: string;
  mobile: string;
  amount: string;
  term: string;
  securityAddress: string;
  purpose: string;
  submittedAt: string;
};

export type FormKind = 'contact' | 'application' | 'long-application';

export interface FormSubmitOptions {
  kind: FormKind;
  data: Record<string, unknown>;
  onSuccess?: (result: { success: true; message: string }) => void;
  onError?: (error: string) => void;
}

const successMessages: Record<FormKind, string> = {
  contact: `Thanks for reaching out. We will get back to you ${AppConfig.responseTime}.`,
  application: `Thank you for your application. A lending specialist will contact you ${AppConfig.responseTime}.`,
  'long-application': `Thank you for your application. AAGT will respond ${AppConfig.responseTime}.`,
};

const subjectFor = (kind: FormKind, data: Record<string, unknown>) => {
  if (kind === 'contact') {
    return `New Contact Message - ${data.name || data.email || 'Website'}`;
  }
  if (kind === 'long-application') {
    return `New Long Form Application - ${data.borrowingEntity || data.email || 'Website'}`;
  }
  return `New Loan Application - ${data.firstName || ''} ${data.lastName || ''}`.trim();
};

export async function submitForm({ kind, data, onSuccess, onError }: FormSubmitOptions) {
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || AppConfig.web3formsKey;

  const payload: Record<string, unknown> = {
    access_key: accessKey,
    from_name: `${AppConfig.name} Website`,
    subject: subjectFor(kind, data),
    page: typeof window !== 'undefined' ? window.location.href : undefined,
    botcheck: '',
    ...data,
  };

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok || result?.success !== true) {
      throw new Error(
        result?.message || 'Submission failed. Please try again or email us directly.'
      );
    }
    const message = successMessages[kind];
    onSuccess?.({ success: true, message });
    return { success: true as const, message };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Network error. Please try again or email us directly.';
    onError?.(message);
    throw error;
  }
}

const formSubmitSucceeded = (payload: unknown) => {
  if (!payload || typeof payload !== 'object') return false;
  const success = (payload as { success?: unknown }).success;
  return success === true || success === 'true';
};

export async function submitLongFormWithPdf({
  summary,
  pdfBytes,
  filename,
  fallbackData,
}: {
  summary: LongFormSummary;
  pdfBytes: Uint8Array;
  filename: string;
  fallbackData: Record<string, unknown>;
}) {
  let formSubmitResult: { ok: boolean; status: number; body: string } | null = null;

  try {
    if (pdfBytes.byteLength > FORMSUBMIT_MAX_BYTES) {
      throw new Error('The filled PDF is larger than the 10 MB FormSubmit limit.');
    }

    const body = new FormData();
    body.append('_subject', `New Long Form Application - ${summary.borrowingEntity}`);
    body.append('_template', 'table');
    body.append('_captcha', 'false');
    body.append('_replyto', summary.email);
    body.append('Borrowing entity', summary.borrowingEntity);
    body.append('Directors', summary.directors);
    body.append('Contact email', summary.email);
    body.append('Mobile', summary.mobile);
    body.append('Amount', summary.amount);
    body.append('Term', summary.term);
    body.append('Security address', summary.securityAddress);
    body.append('Purpose', summary.purpose);
    body.append('Submitted', summary.submittedAt);
    body.append('email', summary.email);
    body.append(
      'attachment',
      new Blob([Uint8Array.from(pdfBytes)], { type: 'application/pdf' }),
      filename
    );

    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
    });
    const text = await response.text();
    formSubmitResult = { ok: response.ok, status: response.status, body: text };
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    const htmlLooksSuccessful =
      !parsed &&
      response.ok &&
      /thank you|submitted successfully|success/i.test(text) &&
      !/activat|confirm your email|check your email/i.test(text);
    if ((response.ok && formSubmitSucceeded(parsed)) || htmlLooksSuccessful) {
      return {
        success: true as const,
        provider: 'formsubmit' as const,
        formSubmit: formSubmitResult,
      };
    }
  } catch (error) {
    formSubmitResult = {
      ok: false,
      status: 0,
      body: error instanceof Error ? error.message : 'Network error',
    };
  }

  const fallback = await submitForm({
    kind: 'long-application',
    data: fallbackData,
  });
  if (fallback?.success === true) {
    return {
      success: true as const,
      provider: 'web3forms' as const,
      formSubmit: formSubmitResult,
    };
  }

  return {
    success: false as const,
    provider: null,
    formSubmit: formSubmitResult,
  };
}
