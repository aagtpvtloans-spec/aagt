import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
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

// Blank template $ glyphs now sit at the top-left of each money box, level with a filled amount.
const MOVED_DOLLAR_COVERS = [
  { page: 0, x: 206.17, y: 148.35, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 728.85, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 675.03, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 629.66, width: 4.45, height: 7.4 },
  { page: 1, x: 376.67, y: 629.67, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 611.82, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 597.42, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 580.38, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 565.63, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 539.84, width: 4.45, height: 7.4 },
  { page: 1, x: 221.28, y: 524.71, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 438.46, width: 4.45, height: 7.4 },
  { page: 1, x: 375.6, y: 438.46, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 438.46, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 412.85, width: 4.45, height: 7.4 },
  { page: 1, x: 375.6, y: 412.85, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 412.85, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 390.77, width: 4.45, height: 7.4 },
  { page: 1, x: 375.6, y: 390.77, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 390.77, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 375.76, width: 4.45, height: 7.4 },
  { page: 1, x: 375.6, y: 375.76, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 375.76, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 352.36, width: 4.45, height: 7.4 },
  { page: 1, x: 375.6, y: 352.36, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 352.36, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 327.63, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 313.06, width: 4.45, height: 7.4 },
  { page: 1, x: 375.6, y: 327.63, width: 4.45, height: 7.4 },
  { page: 1, x: 375.59, y: 313.06, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 327.63, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 313.06, width: 4.45, height: 7.4 },
  { page: 1, x: 171.84, y: 291.86, width: 4.45, height: 7.4 },
  { page: 1, x: 375.59, y: 291.86, width: 4.45, height: 7.4 },
  { page: 1, x: 464.28, y: 291.86, width: 4.45, height: 7.4 },
  { page: 2, x: 206.16, y: 142.61, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 739.26, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 687.61, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 642.24, width: 4.45, height: 7.4 },
  { page: 3, x: 376.68, y: 642.24, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 627.02, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 610.01, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 593.09, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 578.22, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 561.59, width: 4.45, height: 7.4 },
  { page: 3, x: 221.28, y: 546.57, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 464.07, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 464.07, width: 4.45, height: 7.4 },
  { page: 3, x: 464.28, y: 464.07, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 438.9, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 438.9, width: 4.45, height: 7.4 },
  { page: 3, x: 464.28, y: 438.9, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 416.82, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 416.82, width: 4.45, height: 7.4 },
  { page: 3, x: 464.28, y: 416.82, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 401.81, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 401.81, width: 4.45, height: 7.4 },
  { page: 3, x: 464.28, y: 401.81, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 377.97, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 377.97, width: 4.45, height: 7.4 },
  { page: 3, x: 464.28, y: 377.97, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 353.68, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 338.67, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 353.68, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 338.67, width: 4.45, height: 7.4 },
  { page: 3, x: 464.27, y: 353.68, width: 4.45, height: 7.4 },
  { page: 3, x: 464.29, y: 338.67, width: 4.45, height: 7.4 },
  { page: 3, x: 171.84, y: 309.52, width: 4.45, height: 7.4 },
  { page: 3, x: 375.6, y: 309.52, width: 4.45, height: 7.4 },
  { page: 3, x: 464.29, y: 309.52, width: 4.45, height: 7.4 },
] as const;

// Original template positions, covered as well in case a bottom glyph remains.
const TEMPLATE_DOLLAR_COVERS = [
  { page: 0, x: 206.17, y: 146.63, width: 4.68, height: 8.95 },
  { page: 1, x: 221.28, y: 704.18, width: 4.2, height: 7.47 },
  { page: 1, x: 221.28, y: 654.92, width: 4.2, height: 7.47 },
  { page: 1, x: 221.28, y: 631.03, width: 4.2, height: 7.47 },
  { page: 1, x: 376.67, y: 631.03, width: 4.2, height: 7.47 },
  { page: 1, x: 221.28, y: 612.64, width: 4.2, height: 6.99 },
  { page: 1, x: 221.28, y: 597.99, width: 4.2, height: 7.47 },
  { page: 1, x: 221.28, y: 580.94, width: 4.2, height: 6.99 },
  { page: 1, x: 221.28, y: 565.47, width: 4.2, height: 7.47 },
  { page: 1, x: 221.28, y: 540.64, width: 4.2, height: 6.99 },
  { page: 1, x: 221.28, y: 525.79, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 437.19, width: 4.2, height: 7.47 },
  { page: 1, x: 375.6, y: 437.19, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 437.19, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 412.75, width: 4.2, height: 7.47 },
  { page: 1, x: 375.6, y: 412.75, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 412.75, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 390.55, width: 4.2, height: 7.47 },
  { page: 1, x: 375.6, y: 390.55, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 390.55, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 376.11, width: 4.2, height: 7.47 },
  { page: 1, x: 375.6, y: 376.11, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 376.11, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 353.83, width: 4.2, height: 7.47 },
  { page: 1, x: 375.6, y: 353.83, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 353.83, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 327.95, width: 4.2, height: 7.47 },
  { page: 1, x: 375.6, y: 327.95, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 327.95, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 317.55, width: 4.2, height: 7.47 },
  { page: 1, x: 375.59, y: 317.55, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 317.55, width: 4.2, height: 7.47 },
  { page: 1, x: 171.84, y: 291.63, width: 4.2, height: 7.47 },
  { page: 1, x: 375.59, y: 291.63, width: 4.2, height: 7.47 },
  { page: 1, x: 464.28, y: 291.63, width: 4.2, height: 7.47 },
  { page: 2, x: 206.16, y: 140.27, width: 4.68, height: 8.95 },
  { page: 3, x: 221.28, y: 717.39, width: 4.2, height: 7.47 },
  { page: 3, x: 221.28, y: 666.63, width: 4.2, height: 7.47 },
  { page: 3, x: 221.28, y: 643.99, width: 4.2, height: 7.47 },
  { page: 3, x: 376.68, y: 642.99, width: 4.2, height: 7.47 },
  { page: 3, x: 221.28, y: 627.44, width: 4.2, height: 6.99 },
  { page: 3, x: 221.28, y: 610.95, width: 4.2, height: 7.47 },
  { page: 3, x: 221.28, y: 593.64, width: 4.2, height: 6.99 },
  { page: 3, x: 221.28, y: 579.44, width: 4.2, height: 7.47 },
  { page: 3, x: 221.28, y: 562.14, width: 4.2, height: 6.99 },
  { page: 3, x: 221.28, y: 547.76, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 464.23, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 464.23, width: 4.2, height: 7.47 },
  { page: 3, x: 464.28, y: 464.23, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 438.67, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 438.67, width: 4.2, height: 7.47 },
  { page: 3, x: 464.28, y: 438.67, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 416.59, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 416.59, width: 4.2, height: 7.47 },
  { page: 3, x: 464.28, y: 416.59, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 403.03, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 403.03, width: 4.2, height: 7.47 },
  { page: 3, x: 464.28, y: 403.03, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 377.86, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 377.86, width: 4.2, height: 7.47 },
  { page: 3, x: 464.28, y: 377.86, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 353.87, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 353.87, width: 4.2, height: 7.47 },
  { page: 3, x: 464.27, y: 353.87, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 343.59, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 343.59, width: 4.2, height: 7.47 },
  { page: 3, x: 464.29, y: 343.59, width: 4.2, height: 7.47 },
  { page: 3, x: 171.84, y: 308.91, width: 4.2, height: 7.47 },
  { page: 3, x: 375.6, y: 308.91, width: 4.2, height: 7.47 },
  { page: 3, x: 464.29, y: 308.91, width: 4.2, height: 7.47 },
] as const;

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
  const pages = pdf.getPages();
  for (const cover of [...TEMPLATE_DOLLAR_COVERS, ...MOVED_DOLLAR_COVERS]) {
    const page = pages[cover.page];
    if (!page) continue;
    page.drawRectangle({
      // Stay inside the cell: the left rule sits just left of each $.
      x: cover.x - 0.1,
      y: cover.y - 0.3,
      width: cover.width + 0.45,
      height: cover.height + 0.6,
      color: rgb(1, 1, 1),
      borderWidth: 0,
    });
  }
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
        const pageRef = widget.P();
        let top = rect.y + rect.height;
        for (const other of rowWidgets) {
          if (other.page !== pageRef) continue;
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

  for (const [name, mapped] of Object.entries(fields)) {
    const value = mapped || (MONEY_FIELDS.has(name) ? '$' : '');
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
