/**
 * Single source of truth for company details, contact information and the
 * headline lending terms that appear across the site. Update figures here
 * rather than in individual pages so the site never contradicts itself.
 */
export const AppConfig = {
  name: 'AAGT Private Loans',
  legalName: 'AAGT Private Loans atf the AAGT Trust',
  abn: '43 730 708 783',
  description:
    'Queensland private lender for Australian companies and trustees. Business loans, investment loans and second mortgages with approval within 2 hours, Australia-wide.',
  tagline: 'Non-bank private lending for Australian businesses and investors',
  mission: 'Making business and investment funding accessible and straightforward',
  slogan: 'DREAM LESS, DO MORE',

  // Contact
  email: 'aagtpvtloans@gmail.com',
  phone: '+61 461 534 088',
  phoneHref: 'tel:+61461534088',
  hours: '24 hours a day, 7 days a week',
  hoursShort: 'Available 24/7 — anytime, anywhere',
  openingHours: 'Mo-Su 00:00-23:59',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00',
    closes: '23:59',
  },
  responseTime: 'within 2 hours',

  // Location
  location: {
    locality: 'Broadbeach',
    area: 'Queensland',
    region: 'Queensland',
    regionCode: 'QLD',
    country: 'Australia',
    countryCode: 'AU',
  },

  // Site
  productionUrl: 'https://aagtpvtloans.com',

  // Headline lending terms
  loanRange: {
    min: 150000,
    max: 10000000,
    currency: 'AUD',
    label: '$150,000 to $10,000,000',
    shortLabel: '$150K – $10M',
  },
  rates: {
    business: 9.5,
    investment: 9.5,
    secondMortgage: 15.95,
    ceiling: 16.95,
  },
  terms: {
    minMonths: 1,
    maxMonths: 12,
    label: '1–12 months',
  },
  lvr: {
    firstMortgage: 75,
    secondMortgageCombined: 70,
  },
  fees: {
    application: 'Nil',
    establishment: '1% of the loan amount',
    ongoing: 'Nil',
    earlyExit: 'Nil',
    thirdParty: 'Valuation, legal and government charges, disclosed before you commit',
  },
  turnaround: {
    approval: 'Within 2 hours',
    settlement: 'Within 48 hours',
  },
  features: [
    'Approval within 2 hours',
    'Settlement within 48 hours',
    'Minimal documentation',
    'Direct lender using our own funds',
    'Available 24/7 — anytime, anywhere',
  ],

  // Third-party form delivery. These keys are public by design.
  web3formsKey: '4d705a31-ec63-40d2-b497-6da0b50a5294',
  staticFormsKey: 'sf_a763905274ce3a77116555af',
} as const;

export const formatAud = (amount: number) =>
  new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(amount);

/** Display a rate without trailing zeros: 9.5 → "9.5", 15.95 → "15.95". */
export const formatRate = (rate: number) => Number.parseFloat(rate.toFixed(2)).toString();
