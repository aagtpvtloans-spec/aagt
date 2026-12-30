import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { toPdfFields, trusteeChecked } from '../src/components/forms/long-form/pdfMap.ts';

const pdfPath = new URL('../public/forms/aagt-loan-application-form.pdf', import.meta.url);
const outDir = process.argv[2] || '/tmp/long-form-pdf-check';
mkdirSync(outDir, { recursive: true });

const draft = {
  step: 0,
  values: {
    applicationDate: '30/12/2026',
    borrowingEntity: 'ENTITY-NAME',
    registeredAddress: 'REG-ADDRESS',
    tradingAddress: 'TRADE-ADDRESS',
    dateOfIncorporation: '18/03/2014',
    periodOfOccupation: 'OCC-YRS',
    acn: 'ACN-VALUE',
    workPhone: 'WORK-PH',
    companyAbn: 'COY-ABN',
    mobilePhone: 'MOBILE-PH',
    trustAbn: 'TRUST-ABN',
    email: 'EMAIL-VALUE',
    director1Phone: 'DIR1-PHONE',
    director2Phone: 'DIR2-PHONE',
    trusteeStatus: 'yes',
    trustName: 'TRUST-NAME',
    director1Name: 'John Test',
    director2Name: 'Jane Test',
    shareholders: 'SHAREHOLDERS',
    accountantDetails: 'ACCOUNTANT',
    securityProperty: 'SECURITY-PROPERTY',
    solicitorFirm: 'SOL-FIRM',
    solicitorContact: 'SOL-CONTACT',
    solicitorPhone: 'SOL-PHONE',
    solicitorFax: 'SOL-FAX',
    solicitorEmail: 'SOL-EMAIL',
    loanTerm: 'TERM-6',
    loanAmount: 'AMOUNT',
    loanPurpose: 'LOAN-PURPOSE',
    coyProp1Address: 'COY-PROP1-ADDR',
    coyProp1Value: 'COY-PROP1-VAL',
    coyProp1Rent: 'COY-PROP1-RENT',
    coyProp1Owner: 'COY-PROP1-OWNER',
    coyProp2Address: 'COY-PROP2-ADDR',
    coyProp2Value: 'COY-PROP2-VAL',
    coyProp2Rent: 'COY-PROP2-RENT',
    coyProp2Owner: 'COY-PROP2-OWNER',
    coyCash: 'COY-CASH',
    coyDebtors: 'COY-DEBTORS',
    coyMotorValue: 'COY-MOTOR1-VAL',
    coyMotorType: 'COY-MOTOR1-TYPE',
    coyMotorValue2: 'COY-MOTOR2-VAL',
    coyMotorType2: 'COY-MOTOR2-TYPE',
    coySharesValue: 'COY-SHARES1-VAL',
    coySharesNames: 'COY-SHARES1-NAME',
    coySharesValue2: 'COY-SHARES2-VAL',
    coySharesNames2: 'COY-SHARES2-NAME',
    coyOtherValue: 'COY-OTHER1-VAL',
    coyOtherNames: 'COY-OTHER1-NAME',
    coyOtherValue2: 'COY-OTHER2-VAL',
    coyOtherNames2: 'COY-OTHER2-NAME',
    exitStrategy: 'COY-EXIT',
    signatoryFullName: 'ENTITY-NAME',
    d1Address: 'D1-ADDRESS',
    d2Address: 'D2-ADDRESS',
    d1ResidenceYears: 'D1-RES',
    d2ResidenceYears: 'D2-RES',
    d1Dob: '04/07/1981',
    d2Dob: '22/11/1984',
    d1HomePhone: 'D1-HOME',
    d2HomePhone: 'D2-HOME',
    d1WorkPhone: 'D1-WORK',
    d2WorkPhone: 'D2-WORK',
    d1Mobile: 'D1-MOB',
    d2Mobile: 'D2-MOB',
    d1Email: 'D1-EMAIL',
    d2Email: 'D2-EMAIL',
    d1MaritalStatus: 'D1-MARITAL',
    d2MaritalStatus: 'D2-MARITAL',
    d1MaritalYears: 'D1-MYRS',
    d2MaritalYears: 'D2-MYRS',
    d1Employer: 'D1-EMPLOYER',
    d2Employer: 'D2-EMPLOYER',
    d1EmploymentTerm: 'D1-EMPTERM',
    d2EmploymentTerm: 'D2-EMPTERM',
    d1Abn: 'D1-ABN',
    d2Abn: 'D2-ABN',
    d1Relationship: 'D1-REL',
    d2Relationship: 'D2-REL',
    d1RelativeName: 'D1-RELNAME',
    d2RelativeName: 'D2-RELNAME',
    d1RelativeAddress: 'D1-RELADDR',
    d2RelativeAddress: 'D2-RELADDR',
    d1RelativePhone: 'D1-RELPH',
    d2RelativePhone: 'D2-RELPH',
    personalAccountant: 'PERS-ACCT',
    personalSolicitorFirm: 'PSOL-FIRM',
    personalSolicitorContact: 'PSOL-CONTACT',
    personalSolicitorPhone: 'PSOL-PHONE',
    personalSolicitorFax: 'PSOL-FAX',
    personalSolicitorEmail: 'PSOL-EMAIL',
    confirmLoanTerm: 'CONFIRM-TERM',
    confirmLoanAmount: 'CONFIRM-AMT',
    guarantorLoanPurpose: 'G-PURPOSE',
    dirHomeAddress: 'DIR-HOME-ADDR',
    dirHomeValue: 'DIR-HOME-VAL',
    dirHomeZoning: 'DIR-HOME-ZONE',
    dirHomeOwner: 'DIR-HOME-OWNER',
    dirInvestAddress: 'DIR-INV-ADDR',
    dirInvestValue: 'DIR-INV-VAL',
    dirInvestRent: 'DIR-INV-RENT',
    dirInvestOwner: 'DIR-INV-OWNER',
    dirCash: 'DIR-CASH',
    dirPersonalEffects: 'PERS-EFFECTS',
    dirMotorValue: 'DIR-MOTOR1-VAL',
    dirMotorType: 'DIR-MOTOR1-TYPE',
    dirMotorValue2: 'DIR-MOTOR2-VAL',
    dirMotorType2: 'DIR-MOTOR2-TYPE',
    dirSharesValue: 'DIR-SHARES1-VAL',
    dirSharesNames: 'DIR-SHARES1-NAME',
    dirSharesValue2: 'DIR-SHARES2-VAL',
    dirSharesNames2: 'DIR-SHARES2-NAME',
    dirSuperValue1: 'DIR-SUPER1-VAL',
    dirSuperFund1: 'DIR-SUPER1-FUND',
    dirSuperValue2: 'DIR-SUPER2-VAL',
    dirSuperFund2: 'DIR-SUPER2-FUND',
    guarantorExitStrategy: 'DIR-EXIT',
    bpdApplicantName: 'BPD-APPLICANT',
    bpdGuarantor1Name: 'BPD-G1-NAME',
    bpdGuarantor2Name: 'BPD-G2-NAME',
    bpdDate1: '30/12/2026',
    bpdDate2: '30/12/2026',
    bpdDate3: '30/12/2026',
    privacyName1: 'PRIV-NAME1',
    privacyName2: 'PRIV-NAME2',
    privacyName3: 'PRIV-NAME3',
    privacyDate1: '30/12/2026',
    privacyDate2: '30/12/2026',
    privacyDate3: '30/12/2026',
  },
  signatures: {
    corpInitials: { mode: 'type', typedName: 'John Test', pngDataUrl: '' },
    director1Initials: { mode: 'type', typedName: 'John Test', pngDataUrl: '' },
    director2Initials: { mode: 'type', typedName: 'Jane Test', pngDataUrl: '' },
    corpSignature: { mode: 'type', typedName: 'CORP-SIGN', pngDataUrl: '' },
    director1Signature: { mode: 'type', typedName: 'DIR1-SIGN', pngDataUrl: '' },
    director2Signature: { mode: 'type', typedName: 'DIR2-SIGN', pngDataUrl: '' },
    bpdApplicantSignature: { mode: 'type', typedName: 'BPD1-SIGN', pngDataUrl: '' },
    bpdGuarantor1Signature: { mode: 'type', typedName: 'BPD2-SIGN', pngDataUrl: '' },
    bpdGuarantor2Signature: { mode: 'type', typedName: 'BPD3-SIGN', pngDataUrl: '' },
    privacyBorrower1Signature: { mode: 'type', typedName: 'PRIV1-SIGN', pngDataUrl: '' },
    privacyBorrower2Signature: { mode: 'type', typedName: 'PRIV2-SIGN', pngDataUrl: '' },
    privacyBorrower3Signature: { mode: 'type', typedName: 'PRIV3-SIGN', pngDataUrl: '' },
  },
};

for (const prefix of [
  'coyLiabProp1',
  'coyLiabProp2',
  'coyLiabProp3',
  'coyLiabMotor1',
  'coyLiabMotor2',
  'coyLiabTax',
  'coyLiabGst',
  'coyLiabOd',
  'dirLiabHome',
  'dirLiabProp1',
  'dirLiabProp2',
  'dirLiabMotor1',
  'dirLiabMotor2',
  'dirLiabCards',
  'dirLiabLoans',
  'dirLiabOther',
]) {
  draft.values[`${prefix}Limit`] = `${prefix}-LIM`;
  draft.values[`${prefix}Lender`] = `${prefix}-LEND`;
  draft.values[`${prefix}Outstanding`] = `${prefix}-OUT`;
  draft.values[`${prefix}Payment`] = `${prefix}-PAY`;
}

const fontSizeForField = (width, height, value) => {
  const byHeight = Math.max(5, Math.min(9, Math.floor(height - 3)));
  const byWidth = Math.max(5, Math.floor((width - 2) / Math.max(value.length * 0.55, 1)));
  return Math.min(byHeight, byWidth);
};

const source = await PDFDocument.load(await Bun.file(pdfPath).arrayBuffer(), {
  ignoreEncryption: true,
  updateMetadata: false,
});
const form = source.getForm();
const font = await source.embedFont(StandardFonts.Helvetica);
const fields = toPdfFields(draft);
for (const name of [
  'p2_initial_1a',
  'p2_initial_1b',
  'p2_initial_2a',
  'p2_initial_2b',
  'p2_initial_3a',
  'p2_initial_3b',
  'p2_initial_4a',
  'p2_initial_4b',
  'p4_initial_1a',
  'p4_initial_1b',
  'p4_initial_2a',
  'p4_initial_2b',
  'p4_initial_3a',
  'p4_initial_3b',
  'p4_initial_4a',
  'p4_initial_4b',
]) {
  if (fields[name]) {
    console.error('initials box should stay blank', name, fields[name]);
    process.exit(1);
  }
}
if (fields.p2_signatory_full_name_1 !== 'ENTITY-NAME') {
  console.error('corporate signing name missing', fields.p2_signatory_full_name_1);
  process.exit(1);
}
if (
  fields.p5_bpd_applicant_name !== 'ENTITY-NAME' ||
  fields.p5_privacy_borrower1_name !== 'ENTITY-NAME' ||
  fields.p5_bpd_signature_1 !== 'CORP-SIGN' ||
  fields.p5_privacy_borrower1_signature !== 'CORP-SIGN'
) {
  console.error('page 5 first signing line is wrong');
  process.exit(1);
}
if (
  fields.p5_bpd_guarantor1_name !== 'John Test' ||
  fields.p5_privacy_borrower2_name !== 'John Test' ||
  fields.p5_bpd_signature_2 !== 'DIR1-SIGN' ||
  fields.p5_privacy_borrower2_signature !== 'DIR1-SIGN'
) {
  console.error('page 5 second signing line is wrong');
  process.exit(1);
}
if (
  fields.p5_bpd_guarantor2_name !== 'Jane Test' ||
  fields.p5_privacy_borrower3_name !== 'Jane Test' ||
  fields.p5_bpd_signature_3 !== 'DIR2-SIGN' ||
  fields.p5_privacy_borrower3_signature !== 'DIR2-SIGN'
) {
  console.error('page 5 third signing line is wrong');
  process.exit(1);
}

for (const [name, value] of Object.entries(fields)) {
  if (!value) continue;
  try {
    const field = form.getTextField(name);
    const rect = field.acroField.getWidgets()[0]?.getRectangle();
    const size = fontSizeForField(rect?.width ?? 80, rect?.height ?? 12, value);
    field.acroField.setDefaultAppearance(`0 g /${font.name} ${size} Tf`);
    field.setText(value);
  } catch (error) {
    console.error('missing field', name, error.message);
  }
}

try {
  const trustee = form.getCheckBox('p1_trustee_status');
  if (trusteeChecked(draft.values)) trustee.check();
} catch {
  // optional
}

form.updateFieldAppearances(font);
const bytes = await source.save({ useObjectStreams: false });
const filledPath = `${outDir}/filled.pdf`;
writeFileSync(filledPath, bytes);

const render = spawnSync('pdftoppm', ['-png', '-r', '140', filledPath, `${outDir}/page`], {
  encoding: 'utf8',
});
if (render.status !== 0) {
  console.error(render.stderr);
  process.exit(render.status ?? 1);
}
if (render.stderr.trim()) {
  console.error(render.stderr);
}
console.log(`wrote ${filledPath} and PNGs in ${outDir}`);
