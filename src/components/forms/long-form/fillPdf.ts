import { PDFDocument, StandardFonts } from 'pdf-lib';
import { FULL_APPLICATION_FORM_PATH } from '@/components/forms/FullApplicationFormLink';
import { getAssetPath } from '@/utils/Helpers';
import { SIGNATURE_PDF_FIELDS, toPdfFields, trusteeChecked } from './pdfMap';
import type { LongFormDraft } from './types';

const dataUrlToBytes = (dataUrl: string) => {
  const base64 = dataUrl.split(',')[1];
  if (!base64) return null;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const fontSizeForField = (height: number) => Math.max(6, Math.min(9, Math.floor(height - 3)));

export async function fillApplicationPdf(draft: LongFormDraft): Promise<Uint8Array> {
  const response = await fetch(getAssetPath(FULL_APPLICATION_FORM_PATH));
  if (!response.ok) {
    throw new Error('Could not load the application PDF.');
  }
  const pdf = await PDFDocument.load(await response.arrayBuffer(), {
    ignoreEncryption: true,
    updateMetadata: false,
  });
  const form = pdf.getForm();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fields = toPdfFields(draft);
  const drawnSignatureFields = new Set(
    Object.entries(SIGNATURE_PDF_FIELDS)
      .filter(([signatureId]) => Boolean(draft.signatures[signatureId]?.pngDataUrl))
      .flatMap(([, fieldNames]) => fieldNames)
  );

  for (const [name, value] of Object.entries(fields)) {
    if (!value || drawnSignatureFields.has(name)) continue;
    try {
      const field = form.getTextField(name);
      const height = field.acroField.getWidgets()[0]?.getRectangle().height ?? 12;
      const size = fontSizeForField(height);
      field.acroField.setDefaultAppearance(`0 g /${font.name} ${size} Tf`);
      field.setText(value);
    } catch {
      // Some mapped names may be checkboxes or missing in a future PDF revision.
    }
  }

  try {
    const trustee = form.getCheckBox('p1_trustee_status');
    if (trusteeChecked(draft.values)) trustee.check();
    else trustee.uncheck();
  } catch {
    // Trustee status is optional if the PDF field type differs.
  }

  for (const [signatureId, fieldNames] of Object.entries(SIGNATURE_PDF_FIELDS)) {
    const png = draft.signatures[signatureId]?.pngDataUrl;
    if (!png) continue;
    const bytes = dataUrlToBytes(png);
    if (!bytes) continue;
    try {
      const image = await pdf.embedPng(bytes);
      for (const fieldName of fieldNames) {
        const field = form.getTextField(fieldName);
        try {
          field.setText('');
        } catch {
          // Leave the field blank if it cannot be cleared.
        }
        const widgets = field.acroField.getWidgets();
        for (const widget of widgets) {
          const rect = widget.getRectangle();
          const pageRef = widget.P();
          const page = pdf.getPages().find((candidate) => candidate.ref === pageRef);
          if (!page) continue;
          page.drawImage(image, {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
          });
        }
      }
    } catch {
      // Keep going if a signature image cannot be drawn.
    }
  }

  form.updateFieldAppearances(font);

  try {
    form.flatten();
  } catch {
    // If flattening fails, the filled appearances are still present.
  }

  return pdf.save();
}

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
