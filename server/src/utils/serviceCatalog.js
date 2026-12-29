// Service catalogue: 9 categories and their sub-services. Added to the database once by migrate.js;
// after that, services are managed from Admin → Services.
// Category names must match client/src/lib/categories.js.
export const CATEGORY_NAMES = [
  'Business Registration & Incorporation',
  'GST & Indirect Taxation',
  'Income Tax & Direct Taxation',
  'Accounting & Bookkeeping',
  'ROC & Corporate Compliance',
  'Licences & Registrations',
  'Startup & Business Growth Services',
  'Audit & Financial Advisory',
  'Virtual Office & Business Address Solutions',
];

// Each row: slug, title, icon, short description, what's included.
// A row with only slug and title is a service that already existed; `from` is its old default title.
const ROWS = [
  [
    { slug: 'private-limited-company', title: 'Private Limited Company Registration' },
    ['public-limited-company', 'Public Limited Company Registration', 'Landmark', 'Register a public limited company that can have many shareholders and raise capital from the public.', 'Name approval support', 'DSC & DIN for directors', 'MOA & AOA drafting', 'Incorporation filing with PAN & TAN'],
    { slug: 'llp-registration', title: 'Limited Liability Partnership (LLP)', from: 'LLP Registration' },
    { slug: 'partnership-firm', title: 'Partnership Firm Registration' },
    { slug: 'proprietorship', title: 'Proprietorship Registration', from: 'Sole Proprietorship Registration' },
    { slug: 'one-person-company', title: 'One Person Company (OPC)' },
    ['section-8-company', 'Section 8 Company Registration', 'Handshake', 'Register a non-profit company for charitable, educational or social work.', 'Name approval support', 'MOA & AOA drafting', 'Licence and incorporation filing', 'PAN & TAN assistance'],
    ['nidhi-company', 'Nidhi Company Registration', 'Landmark', 'Set up a Nidhi company that accepts deposits from and lends to its own members.', 'Eligibility guidance', 'MOA & AOA drafting', 'Incorporation filing', 'Guidance on Nidhi compliance'],
    ['producer-company', 'Producer Company Registration', 'Store', 'Register a company owned by farmers and other primary producers.', 'Structure guidance', 'MOA & AOA drafting', 'Incorporation filing', 'PAN & TAN assistance'],
    ['company-name-approval', 'Company Name Approval', 'BadgeCheck', 'Check and reserve a suitable name for your new company or LLP.', 'Name availability check', 'Name suggestions', 'Name reservation application', 'Resubmission support'],
    ['din-dsc-assistance', 'DIN & DSC Assistance', 'User', 'Get the Director Identification Number and digital signature needed for MCA filings.', 'Document check', 'DSC application support', 'DIN application support', 'DSC registration on the MCA portal'],
  ],
  [
    { slug: 'gst-registration', title: 'GST Registration' },
    { slug: 'gst-return-filing', title: 'GST Return Filing (GSTR-1, GSTR-3B)', from: 'GST Return Filing' },
    ['gst-annual-return', 'GST Annual Return (GSTR-9)', 'FileSpreadsheet', 'Yearly GST return prepared from your books and the returns already filed.', 'Review of filed returns', 'Turnover and tax reconciliation', 'Input tax credit check', 'GSTR-9 filing'],
    ['gst-audit-reconciliation', 'GST Audit & Reconciliation', 'ClipboardCheck', 'Match your books with GST returns and find mismatches early.', 'Books vs returns reconciliation', 'GSTR-2B and purchase matching', 'Input tax credit review', 'Correction report'],
    ['gst-lut-filing', 'GST LUT Filing', 'FileText', 'File a Letter of Undertaking to export without paying IGST upfront.', 'Eligibility check', 'LUT application filing', 'Acknowledgement copy', 'Yearly renewal support'],
    ['gst-refund', 'GST Refund', 'Banknote', 'Claim eligible GST refunds with correct working and documents.', 'Refund eligibility check', 'Refund calculation', 'Application filing', 'Follow-up on department queries'],
    ['gst-cancellation', 'GST Cancellation', 'FileText', 'Close a GST registration you no longer need, the correct way.', 'Pending return check', 'Cancellation application', 'Final return support', 'Query handling'],
    ['gst-revocation', 'GST Revocation', 'ShieldCheck', 'Apply to restore a GST registration cancelled by the department.', 'Review of the cancellation order', 'Pending return filing support', 'Revocation application', 'Reply to department queries'],
    ['gst-amendment', 'GST Amendment', 'FileText', 'Update the address, partners, business activity or other GST registration details.', 'Document check', 'Amendment application', 'Query handling', 'Updated GST certificate'],
    ['gst-notice-litigation', 'GST Notice & Litigation Assistance', 'Scale', 'Understand your GST notice and reply to it properly and on time.', 'Notice review', 'Data and document preparation', 'Reply drafting and filing', 'Appeal and hearing support'],
    ['e-invoicing-e-way-bill', 'E-Invoicing & E-Way Bill Assistance', 'Receipt', 'Set up and generate e-invoices and e-way bills without errors.', 'Applicability check', 'Portal registration', 'E-invoice generation support', 'E-way bill support'],
  ],
  [
    { slug: 'income-tax-return', title: 'Individual ITR Filing', from: 'Income Tax Return Filing' },
    ['business-corporate-itr', 'Business & Corporate ITR Filing', 'Building2', 'Income tax returns for firms, LLPs, companies and business owners.', 'Review of financial statements', 'Tax computation', 'ITR preparation and filing', 'E-verification support'],
    ['tax-planning-advisory', 'Tax Planning & Advisory', 'TrendingUp', 'Plan your income, investments and expenses to pay the right tax.', 'Review of your income', 'Tax regime comparison', 'Deduction and exemption guidance', 'Yearly tax plan'],
    ['tax-audit', 'Tax Audit', 'ClipboardCheck', 'Tax audit support for businesses and professionals who need one.', 'Applicability check', 'Books and records review', 'Audit report preparation', 'Audit report filing'],
    { slug: 'tds-return-filing', title: 'TDS Return Filing' },
    ['tcs-compliance', 'TCS Compliance', 'Percent', 'Collect, deposit and report tax collected at source correctly.', 'Applicability check', 'TCS calculation', 'Payment support', 'Quarterly return filing'],
    ['advance-tax-calculation', 'Advance Tax Calculation', 'Calculator', 'Estimate your advance tax and pay each instalment on time.', 'Income estimate', 'Instalment calculation', 'Challan payment support', 'Due date reminders'],
    ['income-tax-notice', 'Income Tax Notice Assistance', 'Scale', 'Get your income tax notice explained and answered correctly.', 'Notice review', 'Document preparation', 'Reply drafting and filing', 'Follow-up until closure'],
    ['capital-gains-tax-advisory', 'Capital Gains Tax Advisory', 'PieChart', 'Know the tax on property, shares and other assets before or after you sell.', 'Capital gains calculation', 'Exemption guidance', 'Reinvestment options', 'ITR reporting support'],
    ['form-15ca-15cb', 'Form 15CA / 15CB', 'Globe', 'Tax declaration and accountant certificate for payments made outside India.', 'Taxability check', 'Accountant certificate support', 'Online form filing', 'Bank documentation support'],
  ],
  [
    { slug: 'accounting-bookkeeping', title: 'Monthly Bookkeeping', from: 'Accounting & Bookkeeping' },
    ['financial-statement-preparation', 'Financial Statement Preparation', 'FileSpreadsheet', 'Complete financial statements ready for tax, audit and banks.', 'Ledger review', 'Closing entries', 'Profit & loss and balance sheet', 'Notes and schedules'],
    ['profit-loss-account', 'Profit & Loss Account', 'TrendingUp', 'See your income, expenses and real profit for any period.', 'Income and expense classification', 'Expense review', 'Monthly or yearly statement', 'Simple explanation of results'],
    ['balance-sheet-preparation', 'Balance Sheet Preparation', 'Scale', 'A clear statement of what your business owns and owes.', 'Asset and liability review', 'Balance confirmation', 'Depreciation working', 'Balance sheet with schedules'],
    ['bank-reconciliation', 'Bank Reconciliation', 'Landmark', 'Match your books with bank statements and clear the differences.', 'Statement matching', 'Missing entry identification', 'Difference report', 'Correction entries'],
    ['accounts-payable-receivable', 'Accounts Payable & Receivable', 'Receipt', 'Track who owes you, whom you owe and when it is due.', 'Customer and vendor ledgers', 'Ageing reports', 'Payment schedule', 'Outstanding follow-up list'],
    ['payroll-management', 'Payroll Management', 'Users', 'Accurate monthly salaries, payslips and statutory deductions.', 'Salary calculation', 'Payslips', 'PF, ESIC, PT and TDS working', 'Payroll reports'],
    ['mis-reporting', 'MIS Reporting', 'PieChart', 'Regular reports that help you take better business decisions.', 'Sales and expense analysis', 'Cash flow summary', 'Budget vs actual', 'Custom monthly reports'],
    ['virtual-cfo', 'Virtual CFO Services', 'Briefcase', 'Senior finance guidance without hiring a full-time CFO.', 'Budgeting and forecasting', 'Cash flow planning', 'Monthly review meetings', 'Support for funding discussions'],
  ],
  [
    { slug: 'roc-annual-filing', title: 'Annual ROC Filing (AOC-4, MGT-7)', from: 'ROC Annual Compliance' },
    ['llp-annual-filing', 'LLP Annual Filing (Form 8 & 11)', 'FileSpreadsheet', 'Yearly account statement and annual return for your LLP.', 'Form 11 annual return', 'Form 8 statement of accounts', 'Document preparation', 'Filing acknowledgements'],
    ['director-kyc', 'Director KYC (DIR-3 KYC)', 'BadgeCheck', 'Keep your DIN active by completing director KYC on time.', 'DIN status check', 'KYC form or web KYC filing', 'DSC support', 'DIN reactivation support'],
    ['director-appointment-resignation', 'Director Appointment & Resignation', 'Users', 'Add or remove a director with proper documents and MCA filing.', 'Consent and resignation letters', 'Board resolution', 'MCA form filing', 'Register updates'],
    ['share-transfer-allotment', 'Share Transfer & Allotment', 'PieChart', 'Transfer existing shares or issue new ones with proper records.', 'Transfer or allotment documents', 'Board resolutions', 'MCA filing where needed', 'Share certificates and registers'],
    ['company-incorporation-changes', 'Company Incorporation Changes', 'Building2', 'Change your company name, registered office, objects or share capital.', 'Resolution drafting', 'MOA & AOA alteration', 'MCA form filing', 'Updated company records'],
    ['board-shareholder-resolutions', 'Board & Shareholder Resolutions', 'FileText', 'Correctly drafted resolutions, notices and minutes for your meetings.', 'Notice and agenda', 'Resolution drafting', 'Minutes of meetings', 'MCA filing where needed'],
    ['auditor-appointment', 'Auditor Appointment', 'ClipboardCheck', 'Appoint or change your company auditor and inform the ROC.', 'Consent and eligibility letter', 'Resolution drafting', 'Form ADT-1 filing', 'Support for change of auditor'],
    ['charge-creation-satisfaction', 'Charge Creation & Satisfaction', 'Landmark', 'Register a loan charge with the ROC, or close it after repayment.', 'Loan document review', 'Charge creation filing', 'Charge satisfaction filing', 'Register of charges update'],
    ['company-strike-off', 'Company Strike-Off', 'Briefcase', 'Close an inactive company through the ROC strike-off process.', 'Eligibility check', 'Pending filing review', 'Affidavits and documents', 'Strike-off application'],
    ['annual-compliance-management', 'Annual Compliance Management', 'ShieldCheck', 'One team to handle your company or LLP compliance all year.', 'Compliance calendar', 'Annual filings', 'Meeting documents', 'Due date reminders'],
  ],
  [
    { slug: 'msme-udyam-registration', title: 'Udyam / MSME Registration', from: 'MSME / Udyam Registration' },
    ['shop-act-registration', 'Shop Act Registration', 'Store', 'Register your shop, office or establishment under state rules.', 'State rule check', 'Application filing', 'Registration certificate or intimation', 'Renewal and change support'],
    { slug: 'fssai-license', title: 'FSSAI Registration & Licence', from: 'FSSAI Food License' },
    { slug: 'import-export-code', title: 'Import Export Code (IEC)' },
    ['professional-tax-registration', 'Professional Tax Registration', 'Receipt', 'Register for professional tax in states where it applies.', 'State applicability check', 'Employer and business registration', 'Application filing', 'Payment and return guidance'],
    ['pf-esic-registration', 'PF & ESIC Registration', 'Users', 'Register your business for employee provident fund and state insurance.', 'Applicability check', 'PF registration', 'ESIC registration', 'Employee enrolment guidance'],
    ['digital-signature-certificate', 'Digital Signature Certificate (DSC)', 'BadgeCheck', 'Get a DSC for MCA, GST, income tax and tender portals.', 'Guidance on the right DSC type', 'Application support', 'Video and mobile verification guidance', 'Portal registration help'],
    ['trade-licence', 'Trade Licence', 'FileText', 'Get the local authority licence needed to run your trade.', 'Local rule check', 'Document preparation', 'Application filing', 'Renewal support'],
    ['iso-certification', 'ISO Certification', 'Award', 'Prepare your business for ISO certification of its systems.', 'Guidance on the right standard', 'Documentation support', 'Audit preparation', 'Coordination with the certification body'],
    ['gem-registration', 'GeM Registration', 'Globe', 'Register as a seller on the Government e-Marketplace.', 'Seller profile creation', 'Document upload', 'Product or service listing help', 'Bid participation guidance'],
    { slug: 'trademark-registration', title: 'Trademark Registration' },
  ],
  [
    ['startup-india-registration', 'Startup India Registration', 'Rocket', 'Register your startup on the Startup India portal.', 'Eligibility check', 'Profile creation', 'Document preparation', 'Guidance on available benefits'],
    ['dpiit-recognition', 'DPIIT Recognition', 'BadgeCheck', 'Apply for official recognition of your startup by DPIIT.', 'Eligibility check', 'Innovation write-up support', 'Application filing', 'Query handling'],
    ['business-plan-preparation', 'Business Plan Preparation', 'FileText', 'Turn your idea into a clear plan for yourself, banks or investors.', 'Business model and market overview', 'Operations plan', 'Financial plan', 'Ready-to-share document'],
    ['project-report-preparation', 'Project Report Preparation', 'FileSpreadsheet', 'Detailed project reports for bank loans and government schemes.', 'Project cost and funding details', 'Sales and profit projections', 'Loan repayment working', 'Bank-ready report'],
    ['business-loan-assistance', 'Business Loan Assistance', 'Banknote', 'Prepare and present your business loan application well.', 'Requirement review', 'Document checklist', 'Projection and report support', 'Application follow-up'],
    ['msme-loan-assistance', 'MSME Loan Assistance', 'Landmark', 'Find and apply for suitable loan schemes for MSMEs.', 'Scheme guidance', 'Udyam and document check', 'Project report support', 'Application support'],
    ['government-subsidy-assistance', 'Government Subsidy Assistance', 'Award', 'Know which subsidies your business can apply for, and apply correctly.', 'Scheme eligibility check', 'Document preparation', 'Application filing', 'Status follow-up'],
    ['pitch-deck-financial-projections', 'Pitch Deck & Financial Projections', 'TrendingUp', 'Present your business and its numbers clearly to investors.', 'Pitch deck content', 'Revenue and cost projections', 'Funding requirement working', 'Review before your meeting'],
    ['business-structuring-advisory', 'Business Structuring Advisory', 'Building2', 'Choose the right legal and ownership structure for your business.', 'Comparison of business types', 'Tax and compliance impact', 'Ownership planning', 'Conversion guidance'],
  ],
  [
    ['statutory-audit', 'Statutory Audit', 'ShieldCheck', 'Audit of your financial statements as required by law.', 'Audit planning', 'Books and records verification', 'Discussion of findings', 'Audit report'],
    ['internal-audit', 'Internal Audit', 'ClipboardCheck', 'Find gaps in your processes and controls before they cost you.', 'Process review', 'Control testing', 'Risk findings', 'Improvement suggestions'],
    ['tax-audit-advisory', 'Tax Audit', 'Receipt', 'Tax audit with a full review of your books and records.', 'Applicability check', 'Books and records review', 'Audit report preparation', 'Audit report filing'],
    ['gst-audit-advisory', 'GST Audit & Reconciliation', 'FileSpreadsheet', 'A complete check of your GST records, returns and credits.', 'Books vs returns reconciliation', 'Input tax credit review', 'Risk and mismatch report', 'Department audit support'],
    ['stock-audit', 'Stock Audit', 'Store', 'Physical verification of stock and comparison with your records.', 'Physical stock count', 'Comparison with books', 'Slow and damaged stock report', 'Stock control suggestions'],
    ['due-diligence', 'Due Diligence', 'Scale', 'Check a business properly before you buy, invest or partner.', 'Financial review', 'Tax and compliance review', 'Legal document check', 'Findings and risk report'],
    ['financial-planning', 'Financial Planning', 'PieChart', 'A practical plan for your business and personal financial goals.', 'Review of current finances', 'Goal setting', 'Budget and cash flow plan', 'Periodic review'],
    ['investment-wealth-planning', 'Investment & Wealth Planning', 'TrendingUp', 'Plan your savings and long-term wealth around your goals.', 'Goal and risk discussion', 'Review of existing investments', 'Tax impact overview', 'Periodic review'],
    ['financial-health-check', 'Financial Health Check', 'BadgeCheck', 'A quick review of how strong your business finances are.', 'Profitability review', 'Cash flow and debt review', 'Compliance status check', 'Action list'],
  ],
  [
    ['business-address-solutions', 'Business Address Solutions', 'MapPin', 'Professional office addresses for business correspondence, business presence and eligible business requirements.', 'Address in a professional business centre', 'Use on letterheads, website and visiting cards', 'Mail and courier receipt', 'Supporting documents for eligible uses'],
    ['gst-registration-address', 'GST Registration Address Solutions', 'Receipt', 'Suitable co-working arrangements with designated workspace and supporting documentation, subject to GST requirements.', 'Designated workspace arrangement', 'Rent or licence agreement', 'NOC and utility bill copy', 'Support during GST verification'],
    ['company-llp-registered-office', 'Company & LLP Registered Office', 'Building2', 'Office address arrangements and documentation assistance for company and LLP registered office requirements.', 'Registered office address', 'NOC from the space owner', 'Utility bill and agreement copies', 'Registered office change filing support'],
    ['physical-workspace-meeting-rooms', 'Physical Workspace & Meeting Rooms', 'Users', 'Hot desks, private cabins and meeting rooms in partner co-working spaces, when you need them.', 'Hot desks and dedicated desks', 'Private cabins', 'Meeting and conference rooms by the hour', 'Internet, reception and pantry access'],
  ],
];

export const CATALOG = ROWS.flatMap((rows, c) => rows.map((row, i) => {
  const base = { category: CATEGORY_NAMES[c], sort_order: (c + 1) * 100 + i + 1 };
  if (!Array.isArray(row)) return { ...base, ...row };
  const [slug, title, icon, short_desc, ...features] = row;
  return {
    ...base, slug, title, icon, short_desc, isNew: true,
    description: `${short_desc} Our team explains what applies to you, prepares the paperwork and keeps you updated until the work is complete. Contact us for the exact fee, timeline and documents for your case.`,
    features: JSON.stringify(features),
    documents: '[]',
  };
}));
