export type FieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'date'
  | 'number'
  | 'currency'
  | 'textarea'
  | 'select'
  | 'yesno';

export type FieldDef = {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  preserveCase?: boolean;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  options?: { value: string; label: string }[];
};

export type SignatureValue = {
  mode: 'draw' | 'type';
  typedName: string;
  pngDataUrl: string;
};

export type LongFormDraft = {
  step: number;
  values: Record<string, string>;
  signatures: Record<string, SignatureValue>;
};

export const STORAGE_KEY = 'aagt-long-form-draft-v1';

export const emptySignature = (): SignatureValue => ({
  mode: 'draw',
  typedName: '',
  pngDataUrl: '',
});

export const SIGNATURE_IDS = [
  'corpSignature',
  'director1Signature',
  'director2Signature',
  'bpdApplicantSignature',
  'bpdGuarantor1Signature',
  'bpdGuarantor2Signature',
  'privacyBorrower1Signature',
  'privacyBorrower2Signature',
  'privacyBorrower3Signature',
  'corpInitials',
  'director1Initials',
  'director2Initials',
] as const;

export type SignatureId = (typeof SIGNATURE_IDS)[number];
