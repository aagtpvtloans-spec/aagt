import type { FieldDef } from './types';

export type LayoutCell = {
  field: FieldDef;
  span?: 1 | 2;
  /** Visual order on a single-column screen. Desktop keeps source order. */
  narrowOrder?: number;
};

export type AssetRow = {
  label: string;
  address?: string;
  value?: string;
  detailLabel?: string;
  detail?: string;
  owner?: string;
};

export type LiabilityRow = {
  label: string;
  prefix: string;
};

export type SignatureSlot = {
  id: string;
  label: string;
  required?: boolean;
  compact?: boolean;
};

export type SignLine = {
  signature: SignatureSlot;
  name: FieldDef;
  date: FieldDef;
  nameFirst?: boolean;
  /** Reuse a signature already collected earlier in the form. */
  signatureFrom?: string;
  /** Auto-fill the print name from an earlier field. */
  nameFrom?: 'borrowingEntity' | 'director1Name' | 'director2Name';
};

export type PageSection =
  | { kind: 'fields'; heading?: string; cells: LayoutCell[] }
  | { kind: 'assets'; heading: string; rows: AssetRow[] }
  | { kind: 'liabilities'; heading: string; rows: LiabilityRow[] }
  | { kind: 'text'; heading: string; body: string }
  | { kind: 'signatures'; heading?: string; slots: SignatureSlot[] }
  | { kind: 'signLine'; line: SignLine };

export type FormPage = {
  id: string;
  name: string;
  heading: string;
  intro?: string;
  sections: PageSection[];
};

const field = (
  id: string,
  label: string,
  type: FieldDef['type'] = 'text',
  extra: Partial<FieldDef> = {}
): FieldDef => ({ id, label, type, ...extra });

export const FORM_PAGES: FormPage[] = [
  {
    id: 'page-1',
    name: 'Company borrower information',
    heading: 'BUSINESS/ INVESTMENT - LOAN APPLICATION',
    intro:
      'TO: AAGT Private Loans. I/We (“Borrower”) hereby submit my/our application for a Business/Investment Loan to be made available to me/us/the Company, subject to your terms and conditions.',
    sections: [
      {
        kind: 'fields',
        cells: [
          {
            field: field('borrowingEntity', 'Borrowing entity full name', 'text', {
              required: true,
              autoComplete: 'organization',
            }),
            span: 2,
            narrowOrder: 1,
          },
          {
            field: field('registeredAddress', 'Reg’d Address', 'textarea'),
            narrowOrder: 2,
          },
          {
            field: field('tradingAddress', 'Physical/ Trading Address', 'textarea'),
            narrowOrder: 6,
          },
          { field: field('dateOfIncorporation', 'Date of Incorporation', 'date'), narrowOrder: 3 },
          {
            field: field('periodOfOccupation', 'Term of Occupancy (yrs)', 'number'),
            narrowOrder: 7,
          },
          { field: field('acn', 'Coy ACN'), narrowOrder: 4 },
          { field: field('workPhone', 'Main Work Ph', 'tel'), narrowOrder: 8 },
          { field: field('companyAbn', 'Coy ABN'), narrowOrder: 5 },
          {
            field: field('mobilePhone', 'Mobile Ph No.', 'tel', { required: true }),
            narrowOrder: 9,
          },
          {
            field: field('email', 'Email', 'email', { required: true, autoComplete: 'email' }),
            narrowOrder: 10,
          },
          { field: field('trustAbn', 'Trust ABN (If applicable)'), narrowOrder: 11 },
          {
            field: field('director1Phone', 'DIRECTOR 1 ASIC number', 'tel', { preserveCase: true }),
            narrowOrder: 12,
          },
          {
            field: field('director2Phone', 'DIRECTOR 2 ASIC number', 'tel', { preserveCase: true }),
            narrowOrder: 13,
          },
          {
            field: field('trusteeStatus', 'Trustee Status', 'yesno'),
            narrowOrder: 14,
          },
          { field: field('trustName', 'Name of Trust (if Applicable)'), narrowOrder: 15 },
          {
            field: field('director1Name', 'Director 1 Name'),
            narrowOrder: 16,
          },
          {
            field: field('shareholders', 'Share-Holders Names & %age Holdings', 'textarea'),
            narrowOrder: 17,
          },
          { field: field('director2Name', 'Director 2 Name'), span: 2, narrowOrder: 18 },
          {
            field: field(
              'accountantDetails',
              'Name & Address & Phone number of ACCOUNTANT',
              'textarea'
            ),
            span: 2,
            narrowOrder: 19,
          },
          {
            field: field(
              'securityProperty',
              'Proposed Security Property Details – Address & RPD',
              'textarea'
            ),
            span: 2,
            narrowOrder: 20,
          },
        ],
      },
      {
        kind: 'fields',
        heading: 'Coy SOLICITORS Details',
        cells: [
          { field: field('solicitorFirm', 'Firm Name') },
          { field: field('solicitorContact', 'Contact Name') },
          { field: field('solicitorPhone', 'Ph No.', 'tel') },
          { field: field('solicitorFax', 'Fax No.', 'tel') },
          { field: field('solicitorEmail', 'Email address', 'email'), span: 2 },
        ],
      },
      {
        kind: 'fields',
        cells: [
          {
            field: field('loanTerm', 'Loan Term of Facility Requested (months)', 'number', {
              hint: 'Max. Term = 6 Months',
            }),
          },
          { field: field('loanAmount', 'Amount requested', 'currency') },
          {
            field: field(
              'loanPurpose',
              'Write here WHY the Borrower requires the Loan.',
              'textarea'
            ),
            span: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'page-2',
    name: 'Company borrower assets and liabilities',
    heading: 'COMPANY ASSETS',
    sections: [
      {
        kind: 'assets',
        heading: 'COMPANY ASSETS',
        rows: [
          {
            label: 'Existing Invest Property(s) (Address)',
            address: 'coyProp1Address',
            value: 'coyProp1Value',
            detailLabel: 'Rent & Type (eg. $150 pw & t’house)',
            detail: 'coyProp1Rent',
            owner: 'coyProp1Owner',
          },
          {
            label: 'Existing Invest Property(s) (Address)',
            address: 'coyProp2Address',
            value: 'coyProp2Value',
            detailLabel: 'Rent & Type (eg. $150 pw & t’house)',
            detail: 'coyProp2Rent',
            owner: 'coyProp2Owner',
          },
          {
            label: 'Cash Holdings',
            value: 'coyCash',
            detailLabel: 'Debtors',
            detail: 'coyDebtors',
          },
          {
            label: 'Motor Vehicles',
            value: 'coyMotorValue',
            detailLabel: 'Type of Car(s)',
            detail: 'coyMotorType',
          },
          {
            label: 'Motor Vehicles',
            value: 'coyMotorValue2',
            detailLabel: 'Type of Car(s)',
            detail: 'coyMotorType2',
          },
          {
            label: 'Shares, Managed Funds, Bonds etc.',
            value: 'coySharesValue',
            detailLabel: 'Name(s)',
            detail: 'coySharesNames',
          },
          {
            label: 'Shares, Managed Funds, Bonds etc.',
            value: 'coySharesValue2',
            detailLabel: 'Name(s)',
            detail: 'coySharesNames2',
          },
          {
            label: 'Any Other Asset',
            value: 'coyOtherValue',
            detailLabel: 'Name(s) / Description',
            detail: 'coyOtherNames',
          },
          {
            label: 'Any Other Asset',
            value: 'coyOtherValue2',
            detailLabel: 'Name(s) / Description',
            detail: 'coyOtherNames2',
          },
        ],
      },
      {
        kind: 'liabilities',
        heading: 'COMPANY LIABILITIES',
        rows: [
          { label: 'Invest. Prop 1', prefix: 'coyLiabProp1' },
          { label: 'Invest. Prop 2', prefix: 'coyLiabProp2' },
          { label: 'Invest. Prop 3', prefix: 'coyLiabProp3' },
          { label: 'Motor Vehicles', prefix: 'coyLiabMotor1' },
          { label: 'Motor Vehicles', prefix: 'coyLiabMotor2' },
          { label: 'Guarantees/ Tax Obligations', prefix: 'coyLiabTax' },
          { label: 'SGC & GST Obligations', prefix: 'coyLiabGst' },
          { label: 'Bus. O/Drafts', prefix: 'coyLiabOd' },
        ],
      },
      {
        kind: 'fields',
        cells: [
          {
            field: field(
              'exitStrategy',
              'Write here how the Borrower plans to repay the Loan. (eg. Selling an Asset, Refinancing, Funds coming from 3rd party, etc.)',
              'textarea'
            ),
            span: 2,
          },
        ],
      },
      {
        kind: 'text',
        heading: 'I/We hereby certify, as evidenced by our signatures below, that:',
        body: '1. The information herein is true & correct and is NOT fraudulent, misleading or deceptive in any way. 2. I/We further acknowledge that the lender will be relying on the information in this application in assessing my/our application. 3. I/We have read & understood the attached Privacy Agreement. 4. Unless specifically stated otherwise, this loan application is for business or investment purposes.',
      },
      {
        kind: 'signatures',
        slots: [
          { id: 'corpSignature', label: 'Signature/s for Corporate Borrower', required: true },
        ],
      },
      {
        kind: 'fields',
        cells: [
          {
            field: field('signatoryName', 'Signatory name', 'text', {
              readOnly: true,
              hint: 'Filled automatically from Director 1 on page 1.',
            }),
            span: 2,
          },
          {
            field: field('signatoryFullName', 'Corporate / borrowing entity name', 'text', {
              readOnly: true,
              hint: 'Filled automatically from the borrowing entity full name on page 1.',
            }),
            span: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'page-3',
    name: 'Director / Guarantor information',
    heading: 'DIRECTORS/ GUARANTORS',
    intro:
      'TO: AAGT Private Loans. I/We (“Directors/ Guarantors”) hereby submit my/our information in order to support my/our/our company’s application for a Short Term/ Bridging Loan with your company.',
    sections: [
      {
        kind: 'fields',
        cells: [
          { field: field('director1Name', 'Guarantor/ Director 1') },
          { field: field('director2Name', 'Guarantor/ Director 2') },
          { field: field('d1Address', 'Address', 'textarea') },
          { field: field('d2Address', 'Address', 'textarea') },
          { field: field('d1ResidenceYears', 'Period of Residence (yrs)', 'number') },
          { field: field('d2ResidenceYears', 'Period of Residence (yrs)', 'number') },
          { field: field('d1Dob', 'Date of Birth', 'date') },
          { field: field('d2Dob', 'Date of Birth', 'date') },
          { field: field('d1HomePhone', 'Home Ph', 'tel') },
          { field: field('d2HomePhone', 'Home Ph', 'tel') },
          { field: field('d1WorkPhone', 'Work Ph', 'tel') },
          { field: field('d2WorkPhone', 'Work Ph', 'tel') },
          { field: field('d1Mobile', 'Mob Ph', 'tel') },
          { field: field('d2Mobile', 'Mob Ph', 'tel') },
          { field: field('d1Email', 'Email', 'email') },
          { field: field('d2Email', 'Email', 'email') },
          { field: field('d1MaritalStatus', 'Marital Status') },
          { field: field('d2MaritalStatus', 'Marital Status') },
          { field: field('d1MaritalYears', 'For (yrs)', 'number') },
          { field: field('d2MaritalYears', 'For (yrs)', 'number') },
          { field: field('d1Employer', 'Employers Name & Address', 'textarea') },
          { field: field('d2Employer', 'Employers Name & Address', 'textarea') },
          { field: field('d1EmploymentTerm', 'Term of Employment') },
          { field: field('d2EmploymentTerm', 'Term of Employment') },
          { field: field('d1Abn', 'Your ABN') },
          { field: field('d2Abn', 'Your ABN') },
          { field: field('d1Relationship', 'Relationship to Applicant') },
          { field: field('d2Relationship', 'Relationship to Applicant') },
          { field: field('d1RelativeName', 'Name of Nearest Relative NOT living with you') },
          { field: field('d2RelativeName', 'Name of Nearest Relative NOT living with you') },
          { field: field('d1RelativeAddress', 'Address', 'textarea') },
          { field: field('d2RelativeAddress', 'Address', 'textarea') },
          { field: field('d1RelativePhone', 'Ph.', 'tel') },
          { field: field('d2RelativePhone', 'Ph.', 'tel') },
          {
            field: field(
              'personalAccountant',
              'Name & Address & Ph No. of Personal ACCOUNTANT',
              'textarea'
            ),
            span: 2,
          },
        ],
      },
      {
        kind: 'fields',
        heading: 'Your Prsnl Solicitors’ Details',
        cells: [
          { field: field('personalSolicitorFirm', 'Firm Name') },
          { field: field('personalSolicitorContact', 'Contact Name') },
          { field: field('personalSolicitorPhone', 'Ph No.', 'tel') },
          { field: field('personalSolicitorFax', 'Fax No.', 'tel') },
          { field: field('personalSolicitorEmail', 'Email address', 'email'), span: 2 },
          {
            field: field(
              'confirmLoanTerm',
              'Pls Confirm your understanding of Loan Term Requested (months)',
              'number',
              {
                hint: 'Max. Term = 6 Months',
              }
            ),
          },
          {
            field: field(
              'confirmLoanAmount',
              'Pls Confirm your understanding of Amount requested',
              'currency'
            ),
          },
          {
            field: field(
              'guarantorLoanPurpose',
              'Write here WHY the Borrower requires the Loan.',
              'textarea'
            ),
            span: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'page-4',
    name: 'Director / Guarantor assets and liabilities',
    heading: 'DIRECTORS/ GUARANTORS ASSETS',
    sections: [
      {
        kind: 'assets',
        heading: 'DIRECTORS/ GUARANTORS ASSETS',
        rows: [
          {
            label: 'Home Location (Address)',
            address: 'dirHomeAddress',
            value: 'dirHomeValue',
            detailLabel: 'Zoning & Size (eg. Rural, 2 acres)',
            detail: 'dirHomeZoning',
            owner: 'dirHomeOwner',
          },
          {
            label: 'Existing Invest Property(s) Location',
            address: 'dirInvestAddress',
            value: 'dirInvestValue',
            detailLabel: 'Rent & Type (eg. $150 pw & t’house)',
            detail: 'dirInvestRent',
            owner: 'dirInvestOwner',
          },
          {
            label: 'Cash Savings',
            value: 'dirCash',
            detailLabel: 'Personal Effects',
            detail: 'dirPersonalEffects',
          },
          {
            label: 'Motor Vehicles',
            value: 'dirMotorValue',
            detailLabel: 'Type of Car(s)',
            detail: 'dirMotorType',
          },
          {
            label: 'Motor Vehicles',
            value: 'dirMotorValue2',
            detailLabel: 'Type of Car(s)',
            detail: 'dirMotorType2',
          },
          {
            label: 'Shares, Managed Funds, Bonds etc.',
            value: 'dirSharesValue',
            detailLabel: 'Name(s)',
            detail: 'dirSharesNames',
          },
          {
            label: 'Shares, Managed Funds, Bonds etc.',
            value: 'dirSharesValue2',
            detailLabel: 'Name(s)',
            detail: 'dirSharesNames2',
          },
          {
            label: 'Superannuation',
            value: 'dirSuperValue1',
            detailLabel: 'Name of Fund',
            detail: 'dirSuperFund1',
          },
          {
            label: 'Superannuation',
            value: 'dirSuperValue2',
            detailLabel: 'Name of Fund',
            detail: 'dirSuperFund2',
          },
        ],
      },
      {
        kind: 'liabilities',
        heading: 'DIRECTORS/ GUARANTORS LIABILITIES',
        rows: [
          { label: 'Home', prefix: 'dirLiabHome' },
          { label: 'Invest. Prop 1', prefix: 'dirLiabProp1' },
          { label: 'Invest. Prop 2', prefix: 'dirLiabProp2' },
          { label: 'Motor Vehicles', prefix: 'dirLiabMotor1' },
          { label: 'Motor Vehicles', prefix: 'dirLiabMotor2' },
          { label: 'Credit Cards', prefix: 'dirLiabCards' },
          { label: 'Personal Loans, O/Drafts, Tax Debts', prefix: 'dirLiabLoans' },
          { label: 'Personal Loans, O/Drafts, Tax Debts', prefix: 'dirLiabOther' },
        ],
      },
      {
        kind: 'fields',
        cells: [
          {
            field: field(
              'guarantorExitStrategy',
              'Write here HOW the Borrower plans to repay the Loan. (eg. Selling an Asset, Refinancing, Funds coming via 3rd party, etc.)',
              'textarea'
            ),
            span: 2,
          },
        ],
      },
      {
        kind: 'text',
        heading: 'I/We hereby certify, as evidenced by our signatures below, that:',
        body: '1. The information herein is true & correct and is NOT fraudulent, misleading or deceptive in any way. 2. I/We further acknowledge that the lender will be relying on the information in this application in assessing my/our application. 3. I/We have read & understood the attached Privacy Agreement. 4. Unless specifically stated otherwise, this loan application is for Business/ Investment purposes only.',
      },
      {
        kind: 'signatures',
        slots: [
          { id: 'director1Signature', label: 'Director 1 / Guarantor 1 Sign', required: true },
          { id: 'director2Signature', label: 'Director 2 / Guarantor 2 Sign' },
        ],
      },
      {
        kind: 'fields',
        cells: [
          { field: field('director1Name', 'Director 1 / Guarantor 1 Name (Print Name)') },
          { field: field('director2Name', 'Director 2 / Guarantor 2 Name (Print Name)') },
        ],
      },
    ],
  },
  {
    id: 'page-5',
    name: 'Business purpose declaration and Privacy Act consent',
    heading: 'BUSINESS PURPOSE DECLARATION',
    intro:
      '(section 13 (5) of the National Credit Code, regulation 68, National Consumer Credit Protection Regulations) This declaration must be signed by all Borrowers for it to be effective. I/We declare that the credit to be provided to me/us by the credit provider is to be applied wholly or predominantly for investment or business purpose (or for both purposes).',
    sections: [
      {
        kind: 'text',
        heading: 'WARNING!!!',
        body: 'YOU SHOULD NOT SIGN THIS DECLARATION UNLESS THIS LOAN IS WHOLLY OR PREDOMINANTLY FOR BUSINESS OR INVESTMENT PURPOSES. BY SIGNING THIS DECLARATION, YOU WILL LOSE YOUR PROTECTION UNDER THE NATIONAL CONSUMER PROTECTION CODE.',
      },
      {
        kind: 'signLine',
        line: {
          signature: {
            id: 'bpdApplicantSignature',
            label: '1st Signature — Corporate borrower',
          },
          signatureFrom: 'corpSignature',
          name: field('bpdApplicantName', 'Applicant (Print Name)', 'text', {
            readOnly: true,
            hint: 'Filled automatically from the borrowing entity full name on page 1.',
          }),
          nameFrom: 'borrowingEntity',
          date: field('bpdDate1', 'Date', 'date'),
        },
      },
      {
        kind: 'signLine',
        line: {
          signature: {
            id: 'bpdGuarantor1Signature',
            label: '2nd Signature — Director 1 / Guarantor 1',
          },
          signatureFrom: 'director1Signature',
          name: field('bpdGuarantor1Name', 'Guarantor (Print Name)', 'text', {
            readOnly: true,
            hint: 'Filled automatically from Director 1.',
          }),
          nameFrom: 'director1Name',
          date: field('bpdDate2', 'Date', 'date'),
        },
      },
      {
        kind: 'signLine',
        line: {
          signature: {
            id: 'bpdGuarantor2Signature',
            label: '3rd Signature — Director 2 / Guarantor 2',
          },
          signatureFrom: 'director2Signature',
          name: field('bpdGuarantor2Name', 'Guarantor (Print Name)', 'text', {
            readOnly: true,
            hint: 'Filled automatically from Director 2. Left blank if there is no Director 2.',
          }),
          nameFrom: 'director2Name',
          date: field('bpdDate3', 'Date', 'date'),
        },
      },
      {
        kind: 'text',
        heading: 'PRIVACY ACT 1988 AND GENERAL CONSENT',
        body: 'I/we acknowledge that I/we have made an application for credit through AAGT Private Loans (AAGT). AAGT may seek, disclose and use the personal information you provide for the purpose of providing credit. Subject to the Privacy Act, you may have access to personal information held by contacting the Privacy Officer. I/we authorise AAGT to give and obtain information about my/our credit arrangements with credit providers named in this application, and with credit reporting agencies. By signing, you consent to AAGT seeking, using and disclosing personal information to related companies, credit reporting agencies, service providers, agents, contractors and external advisers, referees, legal and financial advisers, government and regulatory bodies, ratings agencies, payment systems operators, other financial institutions, guarantors and title insurers, including where some of those organisations are overseas. You permit AAGT to give a credit reporting agency identity particulars, the fact that credit has been applied for and the amount, overdue payments, and related credit information. I/We agree that AAGT’s associates may use personal information to offer similar products and to provide information about AAGT’s products and services. If you prefer not to receive this information, please advise us on 0461 534088.',
      },
      {
        kind: 'signLine',
        line: {
          nameFirst: true,
          name: field('privacyName1', 'Borrower 1 (Print Name)', 'text', {
            readOnly: true,
            hint: 'Filled automatically from the borrowing entity full name on page 1.',
          }),
          nameFrom: 'borrowingEntity',
          signature: { id: 'privacyBorrower1Signature', label: 'Signature — Corporate borrower' },
          signatureFrom: 'corpSignature',
          date: field('privacyDate1', 'Date', 'date'),
        },
      },
      {
        kind: 'signLine',
        line: {
          nameFirst: true,
          name: field('privacyName2', 'Borrower 2 / Guarantor 1 (Print Name)', 'text', {
            readOnly: true,
            hint: 'Filled automatically from Director 1.',
          }),
          nameFrom: 'director1Name',
          signature: {
            id: 'privacyBorrower2Signature',
            label: 'Signature — Director 1 / Guarantor 1',
          },
          signatureFrom: 'director1Signature',
          date: field('privacyDate2', 'Date', 'date'),
        },
      },
      {
        kind: 'signLine',
        line: {
          nameFirst: true,
          name: field('privacyName3', 'Borrower 3 / Guarantor 2 (Print Name)', 'text', {
            readOnly: true,
            hint: 'Filled automatically from Director 2. Left blank if there is no Director 2.',
          }),
          nameFrom: 'director2Name',
          signature: {
            id: 'privacyBorrower3Signature',
            label: 'Signature — Director 2 / Guarantor 2',
          },
          signatureFrom: 'director2Signature',
          date: field('privacyDate3', 'Date', 'date'),
        },
      },
    ],
  },
];

export const pageFields = (page: FormPage): FieldDef[] => {
  const fields: FieldDef[] = [];
  for (const section of page.sections) {
    if (section.kind === 'fields') {
      for (const cell of section.cells) fields.push(cell.field);
    }
    if (section.kind === 'signLine') {
      fields.push(section.line.name, section.line.date);
    }
  }
  return fields;
};

export const FORM_STEPS = FORM_PAGES.map((page) => ({
  id: page.id,
  title: page.name,
  fields: pageFields(page),
}));
