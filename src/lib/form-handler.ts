import { AppConfig } from '@/utils/AppConfig';

/**
 * Submits site forms to Web3Forms, which relays them by email. The site is a
 * static export with no server, so this is the only delivery path.
 */
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export type FormKind = 'contact' | 'application' | 'long-application';

export interface FormSubmitOptions {
  kind: FormKind;
  data: Record<string, unknown>;
  attachment?: File;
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

async function postJson(payload: Record<string, unknown>) {
  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || 'Submission failed. Please try again or email us directly.');
  }
  return result;
}

async function postMultipart(payload: Record<string, unknown>, attachment: File) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    formData.append(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  formData.append('attachment', attachment);
  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: formData,
  });
  const result = await response.json();
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || 'Attachment upload failed.');
  }
  return result;
}

export async function submitForm({
  kind,
  data,
  attachment,
  onSuccess,
  onError,
}: FormSubmitOptions) {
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
    if (attachment) {
      try {
        await postMultipart(payload, attachment);
      } catch {
        payload.attachmentNote =
          'A filled PDF copy was generated in the browser. The form service did not accept the attachment, so the full field values and signature images are included in this email.';
        await postJson(payload);
      }
    } else {
      await postJson(payload);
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
