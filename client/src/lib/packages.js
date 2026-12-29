// Packages shown on /pricing.
// ⚠ Edit the prices and inclusions here to match your real offer. The "Basic" prices match the
// "starting at" prices of the services; Standard and Premium prices are examples to be confirmed.
// `service` must be a service title (it pre-fills the customer's request form).
export const PACKAGE_GROUPS = [
  {
    id: 'company', label: 'Company Registration', service: 'Private Limited Company Registration',
    note: 'Government fees and stamp duty, where applicable, are extra and shown to you before you pay.',
    plans: [
      { name: 'Basic', price: 6999, tagline: 'Get incorporated', features: ['Name approval', '2 DSC + 2 DIN', 'MOA & AOA drafting', 'Certificate of Incorporation', 'Company PAN & TAN'] },
      { name: 'Standard', price: 9999, popular: true, tagline: 'Ready to trade', features: ['Everything in Basic', 'GST registration', 'Udyam (MSME) registration', 'Bank account opening support', 'Share certificates'] },
      { name: 'Premium', price: 16999, tagline: 'First year covered', features: ['Everything in Standard', 'Trademark application (1 class)', 'Auditor appointment (ADT-1)', 'INC-20A commencement filing', 'Dedicated compliance manager'] },
    ],
  },
  {
    id: 'gst', label: 'GST', service: 'GST Registration',
    note: 'Our expert confirms the final quote for your business before you pay.',
    plans: [
      { name: 'Basic', price: 999, tagline: 'GST number', features: ['GST registration', 'Document check', 'Application & ARN', 'GST certificate'] },
      { name: 'Standard', price: 3999, popular: true, period: '/ quarter', tagline: 'Registration + returns', features: ['GST registration', 'GSTR-1 & GSTR-3B for 3 months', 'Input tax credit check', 'Due date reminders'] },
      { name: 'Premium', price: 11999, period: '/ year', tagline: 'Full year compliance', features: ['GST registration', 'All monthly returns for 12 months', 'GSTR-9 annual return', 'Notice support', 'Dedicated GST expert'] },
    ],
  },
  {
    id: 'itr', label: 'Income Tax Return', service: 'Individual ITR Filing',
    note: 'Prices are per return for one financial year.',
    plans: [
      { name: 'Salaried', price: 799, tagline: 'Salary & interest', features: ['Form 16 based ITR', 'Old vs new regime check', 'Deductions planning', 'E-verification help'] },
      { name: 'Business', price: 1999, popular: true, tagline: 'Freelancers & shops', features: ['Business / profession income', 'Presumptive tax (44AD/44ADA)', 'Advance tax check', 'Profit & loss summary'] },
      { name: 'Capital gains', price: 3499, tagline: 'Shares, property, crypto', features: ['Capital gains working', 'Exemption planning (54/54F)', 'Foreign income & assets', 'Expert review call'] },
    ],
  },
];
