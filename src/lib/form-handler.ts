import { AppConfig } from '@/utils/AppConfig';

/**
 * Submits site forms to Web3Forms, which relays them by email. The site is a
 * static export with no server, so this is the only delivery path.
 */
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const STATIC_FORMS_ENDPOINT = 'https://api.staticforms.dev/submit';
const STATIC_FORMS_MAX_BYTES = Math.floor(4.5 * 1024 * 1024);
const STATIC_FORMS_TIMEOUT_MS = 15_000;

export type LongFormSummary = {
  borrowingEntity: string;
  abnAcn: string;
  directors: string;
  email: string;
  mobile: string;
  amount: string;
  purpose: string;
};

export type FormKind = 'contact' | 'application' | 'long-application';

export interface WebsiteFormSubmitOptions {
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

export async function submitForm({ kind, data, onSuccess, onError }: WebsiteFormSubmitOptions) {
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

const staticFormsSucceeded = (payload: unknown) => {
  if (!payload || typeof payload !== 'object') return false;
  return (payload as { success?: unknown }).success === true;
};

export async function submitLongFormWithPdf({
  summary,
  message,
  pdfBytes,
  filename,
  fallbackData,
}: {
  summary: LongFormSummary;
  message: string;
  pdfBytes: Uint8Array;
  filename: string;
  fallbackData: Record<string, unknown>;
}) {
  let staticFormsResult: { ok: boolean; status: number; body: string } | null = null;

  try {
    if (pdfBytes.byteLength > STATIC_FORMS_MAX_BYTES) {
      throw new Error('The filled PDF is larger than the 4.5 MB Static Forms limit.');
    }

    const apiKey = process.env.NEXT_PUBLIC_STATIC_FORMS_KEY || AppConfig.staticFormsKey;
    const body = new FormData();
    body.append('apiKey', apiKey);
    body.append('subject', `Long Form Application - ${summary.borrowingEntity}`);
    body.append('replyTo', summary.email);
    body.append('email', summary.email);
    body.append('message', message);
    body.append(
      'attachment',
      new Blob([Uint8Array.from(pdfBytes)], { type: 'application/pdf' }),
      filename
    );

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), STATIC_FORMS_TIMEOUT_MS);
    try {
      const response = await fetch(STATIC_FORMS_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
        signal: controller.signal,
      });
      const text = await response.text();
      staticFormsResult = { ok: response.ok, status: response.status, body: text };
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
      if (response.ok && staticFormsSucceeded(parsed)) {
        return {
          success: true as const,
          provider: 'staticforms' as const,
          staticForms: staticFormsResult,
        };
      }
    } finally {
      window.clearTimeout(timeout);
    }
  } catch (error) {
    staticFormsResult = {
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
      staticForms: staticFormsResult,
    };
  }

  return {
    success: false as const,
    provider: null,
    staticForms: staticFormsResult,
  };
}
