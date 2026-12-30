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

const fontSizeForField = (width: number, height: number, value: string) => {
  const byHeight = Math.max(5, Math.min(8, Math.floor(height - 4)));
  const byWidth = Math.max(5, Math.floor((width - 6) / Math.max(value.length * 0.6, 1)));
  return Math.min(byHeight, byWidth);
};

const wrappedLineCount = (
  width: number,
  size: number,
  value: string,
  font: { widthOfTextAtSize: (text: string, size: number) => number }
) => {
  const maxWidth = Math.max(8, width - 10);
  return value.split(/\s+/).reduce(
    (lines, word) => {
      const current = lines[lines.length - 1] || '';
      const next = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= maxWidth) {
        lines[lines.length - 1] = next;
        return lines;
      }
      lines.push(word);
      return lines;
    },
    ['']
  ).length;
};

const fontSizeThatFits = (
  width: number,
  height: number,
  value: string,
  font: { widthOfTextAtSize: (text: string, size: number) => number }
) => {
  for (let size = Math.min(8, Math.max(5, Math.floor(height - 4))); size >= 5; size -= 1) {
    const lines = wrappedLineCount(width, size, value, font);
    const widestWord = Math.max(
      ...value.split(/\s+/).map((word) => font.widthOfTextAtSize(word, size)),
      0
    );
    const unwrapped = font.widthOfTextAtSize(value, size);
    if (unwrapped <= width - 10 && lines * (size + 1.5) <= height - 2) return size;
    if (widestWord <= width - 10 && lines > 1 && lines * (size + 1.5) <= height - 2) return size;
  }
  return 5;
};

const MONEY_FIELDS = new Set([
  'businessinvestment_0_1_1_1_2_0',
  'businessinvestment_0_1_1_1_4_1_0_0',
  'businessinvestment_0_1_1_1_4_1_1_0',
  'businessinvestment_0_1_1_1_4_0_1_1_0_0',
  'businessinvestment_0_1_1_1_4_0_2_1_0_0_0',
  'p2_motor_vehicle_value_1',
  'businessinvestment_0_1_1_1_4_0_1_1_1_0',
  'p2_shares_value_1',
  'businessinvestment_0_1_1_1_4_0_1_1_2_0',
  'p2_other_asset_value_1',
  'businessinvestment_0_1_1_1_4_0_1_1_3_0',
  'businessinvestment_0_1_1_1_4_0_0_1_0',
  'businessinvestment_0_1_1_1_4_0_3_1_0',
  'businessinvestment_0_1_1_1_4_0_4_1_0',
  'businessinvestment_0_1_1_1_4_0_0_1_1',
  'businessinvestment_0_1_1_1_4_0_3_1_1',
  'businessinvestment_0_1_1_1_4_0_4_1_1',
  'businessinvestment_0_1_1_1_4_0_0_1_2',
  'businessinvestment_0_1_1_1_4_0_3_1_2',
  'businessinvestment_0_1_1_1_4_0_4_1_2',
  'businessinvestment_0_1_1_1_4_0_0_1_4',
  'businessinvestment_0_1_1_1_4_0_3_1_4',
  'businessinvestment_0_1_1_1_4_0_4_1_4',
  'businessinvestment_0_1_1_1_4_0_0_1_5',
  'businessinvestment_0_1_1_1_4_0_3_1_5',
  'businessinvestment_0_1_1_1_4_0_4_1_5',
  'businessinvestment_0_1_1_1_4_0_0_1_6',
  'businessinvestment_0_1_1_1_4_0_3_1_6',
  'businessinvestment_0_1_1_1_4_0_4_1_6',
  'businessinvestment_0_1_1_1_4_0_0_1_3',
  'businessinvestment_0_1_1_1_4_0_3_1_3',
  'businessinvestment_0_1_1_1_4_0_4_1_3',
  'businessinvestment_0_1_1_1_4_0_0_1_7_0',
  'businessinvestment_0_1_1_1_4_0_3_1_7_0',
  'businessinvestment_0_1_1_1_4_0_4_1_7_0',
  'businessinvestment_0_1_1_1_4_0_4_0_3_0_8_0',
  'businessinvestment_0_1_1_1_4_1_0_1',
  'businessinvestment_0_1_1_1_4_1_1_1',
  'businessinvestment_0_1_1_1_4_0_1_1_0_1',
  'businessinvestment_0_1_1_1_4_0_2_1_0_1',
  'p4_motor_vehicle_value_1',
  'businessinvestment_0_1_1_1_4_0_1_1_1_1',
  'p4_shares_value_1',
  'businessinvestment_0_1_1_1_4_0_1_1_2_1',
  'p4_super_value_1',
  'p4_super_value_2',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_0',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_0',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_0',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_1',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_1',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_1',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_2',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_2',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_2',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_3',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_3',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_3',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_4',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_4',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_4',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_5',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_5',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_5',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_6',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_6',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_6',
  'businessinvestment_0_1_1_1_4_0_0_1_7_1_7',
  'businessinvestment_0_1_1_1_4_0_3_1_7_1_7',
  'businessinvestment_0_1_1_1_4_0_4_1_7_1_7',
]);

const ASSET_FONT_GROUPS = [
  [
    'businessinvestment_0_1_1_1_3_1_0_0',
    'businessinvestment_0_1_1_1_4_1_0_0',
    'businessinvestment_0_1_1_1_4_0_0_0_0_0',
    'businessinvestment_0_1_1_1_3_0_0_0',
  ],
  [
    'businessinvestment_0_1_1_1_3_1_1_0',
    'businessinvestment_0_1_1_1_4_1_1_0',
    'businessinvestment_0_1_1_1_4_0_0_0_1_0',
    'businessinvestment_0_1_1_1_3_0_1_0',
  ],
  [
    'businessinvestment_0_1_1_1_3_1_0_1',
    'businessinvestment_0_1_1_1_4_1_0_1',
    'businessinvestment_0_1_1_1_4_0_0_0_0_1',
    'businessinvestment_0_1_1_1_3_0_0_1',
  ],
  [
    'businessinvestment_0_1_1_1_3_1_1_1',
    'businessinvestment_0_1_1_1_4_1_1_1',
    'businessinvestment_0_1_1_1_4_0_0_0_1_1',
    'businessinvestment_0_1_1_1_3_0_1_1',
  ],
];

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
  const imageSignatureFields = new Set(
    Object.entries(SIGNATURE_PDF_FIELDS)
      .filter(([signatureId]) => Boolean(draft.signatures[signatureId]?.pngDataUrl))
      .flatMap(([, fieldNames]) => fieldNames)
  );
  const rowWidgets: {
    page: unknown;
    rect: { x: number; y: number; width: number; height: number };
  }[] = [];
  for (const field of form.getFields()) {
    try {
      for (const widget of field.acroField.getWidgets()) {
        rowWidgets.push({ page: widget.P(), rect: widget.getRectangle() });
      }
    } catch {
      // Checkboxes and other fields still contribute their row bounds.
    }
  }
  for (const name of MONEY_FIELDS) {
    try {
      const field = form.getTextField(name);
      for (const widget of field.acroField.getWidgets()) {
        const rect = widget.getRectangle();
        const page = widget.P();
        let top = rect.y + rect.height;
        for (const other of rowWidgets) {
          if (other.page !== page) continue;
          if (Math.abs(other.rect.y - rect.y) > 4) continue;
          top = Math.max(top, other.rect.y + other.rect.height);
        }
        if (top > rect.y + rect.height + 0.5) {
          widget.setRectangle({
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: top - rect.y,
          });
        }
      }
    } catch {
      // Leave the original box if a money field is missing.
    }
  }

  const groupSize = new Map<string, number>();
  for (const group of ASSET_FONT_GROUPS) {
    let size = 8;
    for (const name of group) {
      const value = fields[name];
      if (!value) continue;
      try {
        const rect = form.getTextField(name).acroField.getWidgets()[0]?.getRectangle();
        size = Math.min(size, fontSizeThatFits(rect?.width ?? 80, rect?.height ?? 12, value, font));
      } catch {
        // Skip a missing asset field when choosing the shared row size.
      }
    }
    for (const name of group) groupSize.set(name, size);
  }

  for (const [name, value] of Object.entries(fields)) {
    if (!value || imageSignatureFields.has(name)) continue;
    try {
      const field = form.getTextField(name);
      const rect = field.acroField.getWidgets()[0]?.getRectangle();
      const width = rect?.width ?? 80;
      const height = rect?.height ?? 12;
      const size =
        groupSize.get(name) ??
        Math.min(
          fontSizeForField(width, height, value),
          fontSizeThatFits(width, height, value, font)
        );
      try {
        field.enableMultiline();
      } catch {
        // Some fields cannot be switched to multiline.
      }
      field.setFontSize(size);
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

  const drawSignatureImage = async (signatureId: string, fieldNames: string[]) => {
    const png = draft.signatures[signatureId]?.pngDataUrl;
    if (!png) return;
    const bytes = dataUrlToBytes(png);
    if (!bytes) return;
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
          const scale = Math.min(rect.width / image.width, rect.height / image.height);
          const width = image.width * scale;
          const height = image.height * scale;
          page.drawImage(image, {
            x: rect.x + Math.max(0, (rect.width - width) / 2),
            y: rect.y + Math.max(0, (rect.height - height) / 2),
            width,
            height,
          });
        }
      }
    } catch {
      // Keep going if a signature image cannot be drawn.
    }
  };

  for (const [signatureId, fieldNames] of Object.entries(SIGNATURE_PDF_FIELDS)) {
    await drawSignatureImage(signatureId, fieldNames);
  }

  form.updateFieldAppearances(font);

  // pdf-lib flatten writes widget appearances that Poppler rejects.
  // Updated appearances keep the filled values visible without that rewrite.
  return pdf.save({ useObjectStreams: false });
}

export { downloadBlob as downloadPdf } from './downloadBlob';
