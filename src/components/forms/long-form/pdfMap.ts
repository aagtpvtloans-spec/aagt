import { parseAuDate, toAuDate } from '@/utils/auDate';
import type { LongFormDraft, SignatureValue } from './types';

const splitDate = (value: string) => parseAuDate(value) ?? { day: '', month: '', year: '' };

const signedLabel = (signature: SignatureValue | undefined) => {
  if (!signature) return '';
  if (signature.pngDataUrl && signature.mode === 'draw') return '';
  if (signature.typedName.trim()) return signature.typedName.trim();
  return '';
};

const initialsLabel = (signature: SignatureValue | undefined) => {
  if (!signature) return '';
  const typed = signature.typedName.trim();
  if (typed) {
    const parts = typed.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
    }
    return typed.slice(0, 2).toUpperCase();
  }
  return signature.pngDataUrl ? 'IN' : '';
};

export const INITIAL_PDF_FIELDS: Record<string, string[]> = {
  corpInitials: ['p2_initial_1a', 'p2_initial_2a', 'p2_initial_3a', 'p2_initial_4a'],
  director1Initials: [
    'p2_initial_1b',
    'p2_initial_2b',
    'p2_initial_3b',
    'p2_initial_4b',
    'p4_initial_1a',
    'p4_initial_2a',
    'p4_initial_3a',
    'p4_initial_4a',
  ],
  director2Initials: ['p4_initial_1b', 'p4_initial_2b', 'p4_initial_3b', 'p4_initial_4b'],
};

export const SIGNATURE_PDF_FIELDS: Record<string, string[]> = {
  corpSignature: ['p2_corp_borrower_signature'],
  director1Signature: ['p4_director1_signature'],
  director2Signature: ['p4_director2_signature'],
  bpdApplicantSignature: ['p5_bpd_signature_1'],
  bpdGuarantor1Signature: ['p5_bpd_signature_2'],
  bpdGuarantor2Signature: ['p5_bpd_signature_3'],
  privacyBorrower1Signature: ['p5_privacy_borrower1_signature'],
  privacyBorrower2Signature: ['p5_privacy_borrower2_signature'],
  privacyBorrower3Signature: ['p5_privacy_borrower3_signature'],
};

export function toPdfFields(draft: LongFormDraft): Record<string, string> {
  const v = draft.values;
  const s = draft.signatures;
  const appDate = splitDate(v.applicationDate || '');
  const gDate = splitDate(v.applicationDate || '');
  const bpd1 = splitDate(v.bpdDate1 || v.applicationDate || '');
  const bpd2 = splitDate(v.bpdDate2 || v.applicationDate || '');
  const bpd3 = splitDate(v.bpdDate3 || v.applicationDate || '');
  const p1 = splitDate(v.privacyDate1 || v.applicationDate || '');
  const p2 = splitDate(v.privacyDate2 || v.applicationDate || '');
  const p3 = splitDate(v.privacyDate3 || v.applicationDate || '');
  const corpInitials = initialsLabel(s.corpInitials);
  const d1Initials = initialsLabel(s.director1Initials);
  const d2Initials = initialsLabel(s.director2Initials);

  return {
    p1_borrower_i_we: v.borrowingEntity || '',
    p1_date_day: appDate.day,
    p1_date_month: appDate.month,
    p1_date_year: appDate.year,
    p1_borrowing_entity_full_name: v.borrowingEntity || '',
    businessinvestment_9_0: v.registeredAddress || '',
    businessinvestment_8_0: v.tradingAddress || '',
    businessinvestment_9_1: v.periodOfOccupation || '',
    businessinvestment_1_0: toAuDate(v.dateOfIncorporation || ''),
    businessinvestment_1_1: v.acn || '',
    businessinvestment_2_0: v.workPhone || '',
    businessinvestment_2_1: v.companyAbn || '',
    businessinvestment_3_0: v.mobilePhone || '',
    businessinvestment_4_1_0: v.trustAbn || '',
    businessinvestment_3_1: v.email || '',
    businessinvestment_4_0: v.director1Phone || '',
    businessinvestment_5_1: v.director2Phone || '',
    businessinvestment_5_0: v.trustName || '',
    businessinvestment_6_1_0_0: v.director1Name || '',
    businessinvestment_6_1_1_0: v.director2Name || '',
    businessinvestment_6_1_0_1: v.shareholders || '',
    businessinvestment_6_1_1_1: v.accountantDetails || '',
    businessinvestment_7_0: v.securityProperty || '',
    businessinvestment_8_1: v.solicitorFirm || '',
    businessinvestment_0_1_1_1_0_0: v.solicitorContact || '',
    businessinvestment_0_1_1_1_0_1: v.solicitorPhone || '',
    businessinvestment_7_1: v.solicitorFax || '',
    businessinvestment_0_1_1_1_1_0: v.solicitorEmail || '',
    businessinvestment_0_1_1_1_1_1: v.loanTerm || '',
    businessinvestment_0_1_1_1_2_0: v.loanAmount || '',
    businessinvestment_0_1_1_1_2_1: v.loanPurpose || '',

    businessinvestment_0_1_1_1_3_1_0_0: v.coyProp1Address || '',
    businessinvestment_0_1_1_1_4_1_0_0: v.coyProp1Value || '',
    businessinvestment_0_1_1_1_4_0_0_0_0_0: v.coyProp1Rent || '',
    businessinvestment_0_1_1_1_3_0_0_0: v.coyProp1Owner || '',
    businessinvestment_0_1_1_1_3_1_1_0: v.coyProp2Address || '',
    businessinvestment_0_1_1_1_4_1_1_0: v.coyProp2Value || '',
    businessinvestment_0_1_1_1_4_0_0_0_1_0: v.coyProp2Rent || '',
    businessinvestment_0_1_1_1_3_0_1_0: v.coyProp2Owner || '',
    businessinvestment_0_1_1_1_4_0_1_1_0_0: v.coyCash || '',
    businessinvestment_0_1_1_1_4_0_2_1_0_0_0: v.coyDebtors || '',
    p2_motor_vehicle_value_1: v.coyMotorValue || '',
    businessinvestment_0_1_1_1_4_0_2_0_1_0: v.coyMotorType || '',
    businessinvestment_0_1_1_1_4_0_1_1_1_0: v.coyMotorValue2 || '',
    businessinvestment_0_1_1_1_4_0_2_1_0_0_1: v.coyMotorType2 || '',
    p2_shares_value_1: v.coySharesValue || '',
    p2_shares_names: v.coySharesNames || '',
    businessinvestment_0_1_1_1_4_0_1_1_2_0: v.coySharesValue2 || '',
    businessinvestment_0_1_1_1_4_0_2_1_0_0_2: v.coySharesNames2 || '',
    p2_other_asset_value_1: v.coyOtherValue || '',
    p2_other_asset_names_1: v.coyOtherNames || '',
    businessinvestment_0_1_1_1_4_0_1_1_3_0: v.coyOtherValue2 || '',
    p2_other_asset_names_2: v.coyOtherNames2 || '',

    businessinvestment_0_1_1_1_4_0_0_1_0: v.coyLiabProp1Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_0: v.coyLiabProp1Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_0: v.coyLiabProp1Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_0: v.coyLiabProp1Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_1: v.coyLiabProp2Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_1: v.coyLiabProp2Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_1: v.coyLiabProp2Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_1: v.coyLiabProp2Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_2: v.coyLiabProp3Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_2: v.coyLiabProp3Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_2: v.coyLiabProp3Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_2: v.coyLiabProp3Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_4: v.coyLiabMotor1Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_4: v.coyLiabMotor1Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_4: v.coyLiabMotor1Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_4: v.coyLiabMotor1Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_5: v.coyLiabMotor2Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_5: v.coyLiabMotor2Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_5: v.coyLiabMotor2Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_5: v.coyLiabMotor2Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_6: v.coyLiabTaxLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_6: v.coyLiabTaxLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_6: v.coyLiabTaxOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_6: v.coyLiabTaxPayment || '',
    businessinvestment_0_1_1_1_4_0_0_1_3: v.coyLiabGstLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_3: v.coyLiabGstLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_3: v.coyLiabGstOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_3: v.coyLiabGstPayment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_0: v.coyLiabOdLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_0: v.coyLiabOdLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_0: v.coyLiabOdOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_0: v.coyLiabOdPayment || '',
    businessinvestment_0_1_1_1_4_0_4_0_0_0_0: v.exitStrategy || '',

    p2_initial_1a: corpInitials,
    p2_initial_1b: d1Initials,
    p2_initial_2a: corpInitials,
    p2_initial_2b: d1Initials,
    p2_initial_3a: corpInitials,
    p2_initial_3b: d1Initials,
    p2_initial_4a: corpInitials,
    p2_initial_4b: d1Initials,
    p2_corp_borrower_signature: signedLabel(s.corpSignature),
    p2_signatory_full_name_1: v.signatoryFullName || '',
    businessinvestment_0_1_1_1_4_0_4_0_2_1_1: v.borrowingEntity || '',

    p3_guarantors_i_we: [v.director1Name, v.director2Name]
      .map((name) => name?.trim())
      .filter(Boolean)
      .join(' & '),
    p3_date_day: gDate.day,
    p3_date_month: gDate.month,
    p3_date_year: gDate.year,
    p3_director1_name: v.director1Name || '',
    businessinvestment_0_1_1_1_4_0_4_0_1_0_1: v.d1Address || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_1: v.d1ResidenceYears || '',
    businessinvestment_0_1_1_1_4_0_4_0_4_0: toAuDate(v.d1Dob || ''),
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_1_1_1: v.d1HomePhone || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_1_0_1: v.d1WorkPhone || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_1_0_0: v.d1Mobile || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_1_1_0: v.d1Email || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_1_0: v.d1MaritalStatus || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_1_1: v.d1MaritalYears || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_2_0: v.d1Employer || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_2_1: v.d1EmploymentTerm || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_5_0: v.d1Abn || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_0: v.d1Relationship || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_1_0_0: v.d1RelativeName || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_1_1_0: v.d1RelativeAddress || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_1_1_1: v.d1RelativePhone || '',
    p3_director2_name: v.director2Name || '',
    businessinvestment_0_1_1_1_4_0_4_0_2_0_1: v.d2Address || '',
    businessinvestment_0_1_1_1_4_0_4_0_4_1_0_0: v.d2ResidenceYears || '',
    businessinvestment_0_1_1_1_4_0_4_0_4_1_1_0: toAuDate(v.d2Dob || ''),
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_0_0: v.d2HomePhone || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_0_1: v.d2WorkPhone || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_0_2: v.d2Mobile || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_0_0_3: v.d2Email || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_3_1: v.d2MaritalStatus || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_3_0: v.d2MaritalYears || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_4_0: v.d2Employer || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_4_1: v.d2EmploymentTerm || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_5_1: v.d2Abn || '',
    businessinvestment_0_1_1_1_4_0_4_0_4_1_0_1: v.d2Relationship || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_1_0_1_0: v.d2RelativeName || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_1_0_1_1: v.d2RelativeAddress || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_6_1_0_1_2: v.d2RelativePhone || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_7_0: v.personalAccountant || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_9_1_0_1: v.personalSolicitorFirm || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_9_1_0_0: v.personalSolicitorContact || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_9_1_1_1: v.personalSolicitorPhone || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_9_0: v.personalSolicitorFax || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_9_1_2_1: v.personalSolicitorEmail || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_7_1: v.confirmLoanTerm || v.loanTerm || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_8_0: v.confirmLoanAmount || v.loanAmount || '',
    businessinvestment_0_1_1_1_4_0_4_0_3_0_8_1: v.guarantorLoanPurpose || v.loanPurpose || '',

    businessinvestment_0_1_1_1_3_1_0_1: v.dirHomeAddress || '',
    businessinvestment_0_1_1_1_4_1_0_1: v.dirHomeValue || '',
    businessinvestment_0_1_1_1_4_0_0_0_0_1: v.dirHomeZoning || '',
    businessinvestment_0_1_1_1_3_0_0_1: v.dirHomeOwner || '',
    businessinvestment_0_1_1_1_3_1_1_1: v.dirInvestAddress || '',
    businessinvestment_0_1_1_1_4_1_1_1: v.dirInvestValue || '',
    businessinvestment_0_1_1_1_4_0_0_0_1_1: v.dirInvestRent || '',
    businessinvestment_0_1_1_1_3_0_1_1: v.dirInvestOwner || '',
    businessinvestment_0_1_1_1_4_0_1_1_0_1: v.dirCash || '',
    businessinvestment_0_1_1_1_4_0_2_1_0_1: v.dirPersonalEffects || '',
    p4_motor_vehicle_value_1: v.dirMotorValue || '',
    businessinvestment_0_1_1_1_4_0_2_0_1_1: v.dirMotorType || '',
    businessinvestment_0_1_1_1_4_0_1_1_1_1: v.dirMotorValue2 || '',
    businessinvestment_0_1_1_1_4_0_2_1_1_1_0_0: v.dirMotorType2 || '',
    p4_shares_value_1: v.dirSharesValue || '',
    p4_shares_names: v.dirSharesNames || '',
    businessinvestment_0_1_1_1_4_0_1_1_2_1: v.dirSharesValue2 || '',
    businessinvestment_0_1_1_1_4_0_2_1_1_1_0_1: v.dirSharesNames2 || '',
    p4_super_value_1: v.dirSuperValue1 || '',
    p4_super_fund_name_1: v.dirSuperFund1 || '',
    p4_super_value_2: v.dirSuperValue2 || '',
    p4_super_fund_name_2: v.dirSuperFund2 || '',

    businessinvestment_0_1_1_1_4_0_0_1_7_1_0: v.dirLiabHomeLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_0: v.dirLiabHomeLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_0: v.dirLiabHomeOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_0: v.dirLiabHomePayment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_1: v.dirLiabProp1Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_1: v.dirLiabProp1Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_1: v.dirLiabProp1Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_1: v.dirLiabProp1Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_2: v.dirLiabProp2Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_2: v.dirLiabProp2Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_2: v.dirLiabProp2Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_2: v.dirLiabProp2Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_3: v.dirLiabMotor1Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_3: v.dirLiabMotor1Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_3: v.dirLiabMotor1Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_3: v.dirLiabMotor1Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_4: v.dirLiabMotor2Limit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_4: v.dirLiabMotor2Lender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_4: v.dirLiabMotor2Outstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_4: v.dirLiabMotor2Payment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_5: v.dirLiabCardsLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_5: v.dirLiabCardsLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_5: v.dirLiabCardsOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_5: v.dirLiabCardsPayment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_6: v.dirLiabLoansLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_6: v.dirLiabLoansLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_6: v.dirLiabLoansOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_6: v.dirLiabLoansPayment || '',
    businessinvestment_0_1_1_1_4_0_0_1_7_1_7: v.dirLiabOtherLimit || '',
    businessinvestment_0_1_1_1_4_0_3_0_7_1_7: v.dirLiabOtherLender || '',
    businessinvestment_0_1_1_1_4_0_3_1_7_1_7: v.dirLiabOtherOutstanding || '',
    businessinvestment_0_1_1_1_4_0_4_1_7_1_7: v.dirLiabOtherPayment || '',
    businessinvestment_0_1_1_1_4_0_4_0_0_0_1: v.guarantorExitStrategy || v.exitStrategy || '',

    p4_initial_1a: d1Initials,
    p4_initial_1b: d2Initials,
    p4_initial_2a: d1Initials,
    p4_initial_2b: d2Initials,
    p4_initial_3a: d1Initials,
    p4_initial_3b: d2Initials,
    p4_initial_4a: d1Initials,
    p4_initial_4b: d2Initials,
    p4_director1_signature: signedLabel(s.director1Signature),
    p4_director1_print_name: v.director1Name || '',
    p4_director2_signature: signedLabel(s.director2Signature),
    p4_director2_print_name: v.director2Name || '',

    p5_bpd_signature_1: signedLabel(s.bpdApplicantSignature),
    p5_bpd_applicant_name: v.bpdApplicantName || v.signatoryFullName || '',
    p5_bpd_date1_day: bpd1.day,
    p5_bpd_date1_month: bpd1.month,
    p5_bpd_date1_year: bpd1.year,
    p5_bpd_signature_2: signedLabel(s.bpdGuarantor1Signature),
    p5_bpd_guarantor1_name: v.bpdGuarantor1Name || v.director1Name || '',
    p5_bpd_date2_day: bpd2.day,
    p5_bpd_date2_month: bpd2.month,
    p5_bpd_date2_year: bpd2.year,
    p5_bpd_signature_3: signedLabel(s.bpdGuarantor2Signature),
    p5_bpd_guarantor2_name: v.bpdGuarantor2Name || v.director2Name || '',
    p5_bpd_date3_day: bpd3.day,
    p5_bpd_date3_month: bpd3.month,
    p5_bpd_date3_year: bpd3.year,
    p5_privacy_borrower1_name: v.privacyName1 || v.signatoryFullName || '',
    p5_privacy_borrower1_signature: signedLabel(s.privacyBorrower1Signature),
    p5_privacy_date1_day: p1.day,
    p5_privacy_date1_month: p1.month,
    p5_privacy_date1_year: p1.year,
    p5_privacy_borrower2_name: v.privacyName2 || v.director1Name || '',
    p5_privacy_borrower2_signature: signedLabel(s.privacyBorrower2Signature),
    p5_privacy_date2_day: p2.day,
    p5_privacy_date2_month: p2.month,
    p5_privacy_date2_year: p2.year,
    p5_privacy_borrower3_name: v.privacyName3 || v.director2Name || '',
    p5_privacy_borrower3_signature: signedLabel(s.privacyBorrower3Signature),
    p5_privacy_date3_day: p3.day,
    p5_privacy_date3_month: p3.month,
    p5_privacy_date3_year: p3.year,
  };
}

export function trusteeChecked(values: Record<string, string>) {
  return values.trusteeStatus === 'yes';
}
