import { FORM_PAGES } from './pages';
import type { LongFormDraft, SignatureValue } from './types';

const MAX_PAYLOAD_CHARS = 60_000;
const MAX_SIGNATURE_CHARS = 24_000;

const brisbaneTimestamp = () =>
  new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Brisbane',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date());

const signatureSummary = (signature: SignatureValue | undefined, when: string) => {
  if (!signature) return '';
  if (signature.mode === 'type' && signature.typedName.trim()) {
    return `Signed (typed: ${signature.typedName.trim()}) at ${when}`;
  }
  if (signature.pngDataUrl || signature.typedName.trim()) {
    return `Signed (drawn) at ${when}`;
  }
  return '';
};

const downscalePng = (dataUrl: string, maxWidth = 220) =>
  new Promise<string>((resolve) => {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxWidth / Math.max(image.width, 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve('');
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    image.onerror = () => resolve('');
    image.src = dataUrl;
  });

export async function buildLongFormEmailData(draft: LongFormDraft) {
  const when = brisbaneTimestamp();
  const data: Record<string, string> = {
    email: draft.values.email || '',
    borrowingEntity: draft.values.borrowingEntity || '',
    applicationDate: draft.values.applicationDate || '',
    formType: 'Long Form Application',
    submittedAt: when,
  };

  for (const page of FORM_PAGES) {
    const lines: string[] = [];
    if (page.id === 'page-1' && draft.values.applicationDate?.trim()) {
      lines.push(`Date: ${draft.values.applicationDate.trim()}`);
    }
    if (page.id === 'page-3') {
      const guarantorNames = [draft.values.director1Name, draft.values.director2Name]
        .map((name) => name?.trim())
        .filter(Boolean)
        .join(' & ');
      if (guarantorNames) lines.push(`I/We: ${guarantorNames}`);
      if (draft.values.applicationDate?.trim()) {
        lines.push(`Date: ${draft.values.applicationDate.trim()}`);
      }
    }
    for (const section of page.sections) {
      if (section.kind === 'fields') {
        for (const cell of section.cells) {
          const value = draft.values[cell.field.id]?.trim();
          if (value) lines.push(`${cell.field.label}: ${value}`);
        }
      }
      if (section.kind === 'signLine') {
        const name = draft.values[section.line.name.id]?.trim();
        const date = draft.values[section.line.date.id]?.trim();
        if (name) lines.push(`${section.line.name.label}: ${name}`);
        if (date) lines.push(`${section.line.date.label}: ${date}`);
      }
      if (section.kind === 'assets') {
        for (const row of section.rows) {
          const parts = [row.address, row.value, row.detail, row.owner]
            .map((id) => (id ? draft.values[id]?.trim() : ''))
            .filter(Boolean);
          if (parts.length > 0) lines.push(`${row.label}: ${parts.join(' | ')}`);
        }
      }
      if (section.kind === 'liabilities') {
        for (const row of section.rows) {
          const parts = ['Limit', 'Lender', 'Outstanding', 'Payment']
            .map((suffix) => draft.values[`${row.prefix}${suffix}`]?.trim())
            .filter(Boolean);
          if (parts.length > 0) lines.push(`${row.label}: ${parts.join(' | ')}`);
        }
      }
    }
    if (lines.length > 0) data[page.name] = lines.join('\n');
  }

  const signatureLabels: Record<string, string> = {
    corpInitials: 'Corporate signatory initials',
    director1Initials: 'Director / guarantor 1 initials',
    director2Initials: 'Director / guarantor 2 initials',
    corpSignature: 'Corporate borrower signature',
    director1Signature: 'Director / guarantor 1 signature',
    director2Signature: 'Director / guarantor 2 signature',
    bpdApplicantSignature: 'Business purpose applicant signature',
    bpdGuarantor1Signature: 'Business purpose guarantor 1 signature',
    bpdGuarantor2Signature: 'Business purpose guarantor 2 signature',
    privacyBorrower1Signature: 'Privacy consent applicant signature',
    privacyBorrower2Signature: 'Privacy consent guarantor 1 signature',
    privacyBorrower3Signature: 'Privacy consent guarantor 2 signature',
  };
  const signatureLines: string[] = [];
  const signatureImages: Record<string, string> = {};
  for (const [id, signature] of Object.entries(draft.signatures)) {
    const summary = signatureSummary(signature, when);
    if (summary) signatureLines.push(`${signatureLabels[id] || id}: ${summary}`);
    if (signature.mode === 'draw' && signature.pngDataUrl) {
      const small = await downscalePng(signature.pngDataUrl);
      if (small) signatureImages[`${id}_png`] = small;
    }
  }
  if (signatureLines.length > 0) {
    data.Signatures = signatureLines.join('\n');
  }
  data.note =
    'The applicant can download a filled PDF copy that includes drawn signatures. Signature images are included here only when they fit the form service limits.';

  const baseSize = JSON.stringify(data).length;
  const imageSize = Object.values(signatureImages).reduce(
    (total, value) => total + value.length,
    0
  );
  if (
    imageSize > 0 &&
    imageSize <= MAX_SIGNATURE_CHARS &&
    baseSize + imageSize <= MAX_PAYLOAD_CHARS
  ) {
    Object.assign(data, signatureImages);
  }

  return data;
}
