// Statutory due dates used by the compliance calendars.
// These are the regular due dates. The government often extends them by notification,
// so update this file (or check the official portals) when an extension is announced.

export const CATS = {
  gst: { label: 'GST', dot: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-100', bar: 'border-l-emerald-500' },
  income: { label: 'Income Tax & TDS', dot: 'bg-brand-500', chip: 'bg-brand-50 text-brand-700 ring-brand-100', bar: 'border-l-brand-500' },
  company: { label: 'Company / LLP (ROC)', dot: 'bg-violet-500', chip: 'bg-violet-50 text-violet-700 ring-violet-100', bar: 'border-l-violet-500' },
  labour: { label: 'PF & ESI', dot: 'bg-amber-500', chip: 'bg-amber-50 text-amber-700 ring-amber-100', bar: 'border-l-amber-500' },
};

export const CALENDARS = {
  'compliance-calendar': { key: 'all', title: 'Compliance Calendar', short: 'All Compliance', cats: ['gst', 'income', 'company', 'labour'], intro: 'Every GST, income tax, TDS, ROC and PF/ESI due date in one place.' },
  'gst-calendar': { key: 'gst', title: 'GST Calendar', short: 'GST', cats: ['gst'], intro: 'Due dates for GSTR-1, GSTR-3B, QRMP, composition and annual GST returns.' },
  'income-tax-calendar': { key: 'income', title: 'Income Tax Calendar', short: 'Income Tax & TDS', cats: ['income'], intro: 'ITR, advance tax, TDS/TCS payment and return due dates.' },
  'company-calendar': { key: 'company', title: 'Company (ROC) Calendar', short: 'Company / ROC', cats: ['company'], intro: 'MCA / ROC filings for private limited companies and LLPs.' },
};

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = MONTHS.map((m) => m.slice(0, 3));

const fy = (start) => `FY ${start}-${String(start + 1).slice(2)}`;
// Financial year that has just ended when a due date falls in calendar year y (Apr–Dec dates)
const prevMonth = (y, m) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 });
const monthLabel = ({ y, m }) => `${MONTHS[m]} ${y}`;
const quarterBefore = (y, m) => {
  // quarter that ended just before month m (m = 0 Jan, 3 Apr, 6 Jul, 9 Oct, 4 May ...)
  const q = { 0: [9, 11, -1], 1: [9, 11, -1], 3: [0, 2, 0], 4: [0, 2, 0], 5: [0, 2, 0], 6: [3, 5, 0], 7: [3, 5, 0], 9: [6, 8, 0], 10: [6, 8, 0] }[m];
  if (!q) return '';
  return `${SHORT[q[0]]}–${SHORT[q[1]]} ${y + q[2]}`;
};

/** Rules: each returns the items due in calendar month m (0-11) of year y. */
const RULES = [
  // ---------- GST (monthly) ----------
  (y, m) => ({ cat: 'gst', day: 11, title: 'GSTR-1 (monthly)', desc: `Details of outward supplies (sales) for ${monthLabel(prevMonth(y, m))}.`, who: 'Regular taxpayers filing monthly (turnover above ₹5 crore, or opted for monthly).' }),
  (y, m) => [4, 5, 7, 8, 10, 11, 1, 2].includes(m) && { cat: 'gst', day: 13, title: 'IFF (QRMP, optional)', desc: `Invoice Furnishing Facility for B2B sales of ${monthLabel(prevMonth(y, m))}.`, who: 'Taxpayers under the QRMP scheme who want to pass credit to buyers early.' },
  (y, m) => ({ cat: 'gst', day: 20, title: 'GSTR-3B (monthly)', desc: `Summary return and payment of GST for ${monthLabel(prevMonth(y, m))}.`, who: 'Regular taxpayers filing monthly.' }),
  (y, m) => [4, 5, 7, 8, 10, 11, 1, 2].includes(m) && { cat: 'gst', day: 25, title: 'PMT-06 (QRMP tax payment)', desc: `Monthly GST payment for ${monthLabel(prevMonth(y, m))} under the QRMP scheme.`, who: 'Taxpayers under the QRMP scheme (turnover up to ₹5 crore).' },
  (y, m) => ({ cat: 'gst', day: 10, title: 'GSTR-7 & GSTR-8', desc: `GST TDS return (GSTR-7) and e-commerce TCS return (GSTR-8) for ${monthLabel(prevMonth(y, m))}.`, who: 'Government departments deducting GST TDS and e-commerce operators.' }),
  // ---------- GST (quarterly / annual) ----------
  (y, m) => [0, 3, 6, 9].includes(m) && { cat: 'gst', day: 13, title: 'GSTR-1 (quarterly, QRMP)', desc: `Outward supplies for the quarter ${quarterBefore(y, m)}.`, who: 'Taxpayers under the QRMP scheme.' },
  (y, m) => [0, 3, 6, 9].includes(m) && { cat: 'gst', day: 18, title: 'CMP-08 (composition)', desc: `Statement-cum-challan for the quarter ${quarterBefore(y, m)}.`, who: 'Composition scheme taxpayers.' },
  (y, m) => [0, 3, 6, 9].includes(m) && { cat: 'gst', day: 22, title: 'GSTR-3B (quarterly) – Category X states', desc: `Quarterly summary return for ${quarterBefore(y, m)}. Category X includes Maharashtra, Gujarat, Karnataka, Goa, Kerala, Tamil Nadu, Telangana, Andhra Pradesh, Chhattisgarh, MP and nearby UTs.`, who: 'QRMP taxpayers registered in Category X states.' },
  (y, m) => [0, 3, 6, 9].includes(m) && { cat: 'gst', day: 24, title: 'GSTR-3B (quarterly) – Category Y states', desc: `Quarterly summary return for ${quarterBefore(y, m)}. Category Y includes Delhi, Punjab, Haryana, Rajasthan, UP, Bihar, West Bengal, Odisha, J&K, Himachal, Uttarakhand and the North-East states.`, who: 'QRMP taxpayers registered in Category Y states.' },
  (y, m) => m === 3 && { cat: 'gst', day: 30, title: 'GSTR-4 (annual, composition)', desc: `Annual return for composition taxpayers for ${fy(y - 1)}.`, who: 'Composition scheme taxpayers.' },
  (y, m) => m === 11 && { cat: 'gst', day: 31, title: 'GSTR-9 & GSTR-9C (annual return)', desc: `Annual GST return and reconciliation statement for ${fy(y - 1)}.`, who: 'GSTR-9: turnover above ₹2 crore. GSTR-9C: turnover above ₹5 crore.' },

  // ---------- Income tax / TDS ----------
  (y, m) => m !== 3 && { cat: 'income', day: 7, title: 'TDS / TCS payment', desc: `Deposit TDS and TCS deducted or collected in ${monthLabel(prevMonth(y, m))}.`, who: 'Every person who deducts TDS or collects TCS.' },
  (y, m) => m === 3 && { cat: 'income', day: 30, title: 'TDS payment for March', desc: `Deposit TDS deducted in March ${y} (extended date for the year-end month).`, who: 'Every person who deducts TDS.' },
  (y, m) => [0, 4, 6, 9].includes(m) && { cat: 'income', day: 15, title: 'TCS return (27EQ)', desc: `Quarterly TCS statement for ${quarterBefore(y, m === 4 ? 3 : m)}.`, who: 'Sellers who collect TCS.' },
  (y, m) => [0, 4, 6, 9].includes(m) && { cat: 'income', day: 31, title: 'TDS returns (24Q, 26Q, 27Q)', desc: `Quarterly TDS statements for ${quarterBefore(y, m === 4 ? 3 : m)}.`, who: 'Every person who deducts TDS (salary, contractors, rent, professionals and others).' },
  (y, m) => [1, 5, 7, 10].includes(m) && { cat: 'income', day: 15, title: 'Form 16A (TDS certificate)', desc: 'Issue TDS certificates for non-salary payments for the last quarter.', who: 'Deductors of TDS on non-salary payments.' },
  (y, m) => m === 5 && { cat: 'income', day: 15, title: 'Form 16 to employees', desc: `Issue salary TDS certificates for ${fy(y - 1)}.`, who: 'Employers who deducted TDS on salary.' },
  (y, m) => m === 4 && { cat: 'income', day: 31, title: 'SFT (Form 61A)', desc: `Statement of specified financial transactions for ${fy(y - 1)}.`, who: 'Banks, registrars and other specified reporting entities.' },
  (y, m) => m === 5 && { cat: 'income', day: 15, title: 'Advance tax – 1st instalment (15%)', desc: `Pay at least 15% of estimated tax for ${fy(y)}.`, who: 'Anyone whose tax for the year is ₹10,000 or more (not senior citizens without business income).' },
  (y, m) => m === 8 && { cat: 'income', day: 15, title: 'Advance tax – 2nd instalment (45%)', desc: `Pay at least 45% of estimated tax for ${fy(y)}.`, who: 'Advance tax payers.' },
  (y, m) => m === 11 && { cat: 'income', day: 15, title: 'Advance tax – 3rd instalment (75%)', desc: `Pay at least 75% of estimated tax for ${fy(y)}.`, who: 'Advance tax payers.' },
  (y, m) => m === 2 && { cat: 'income', day: 15, title: 'Advance tax – last instalment (100%)', desc: `Pay 100% of estimated tax for ${fy(y - 1)}. Presumptive taxpayers (44AD / 44ADA) pay their whole advance tax by this date.`, who: 'Advance tax payers.' },
  (y, m) => m === 6 && { cat: 'income', day: 31, title: 'ITR filing – non-audit cases', desc: `Income tax return for ${fy(y - 1)} for individuals, HUFs and others whose accounts are not audited.`, who: 'Salaried people, pensioners, small businesses and professionals without audit.' },
  (y, m) => m === 8 && { cat: 'income', day: 30, title: 'Tax audit report', desc: `File the tax audit report (Form 3CA/3CB-3CD) for ${fy(y - 1)}.`, who: 'Businesses and professionals whose accounts must be audited.' },
  (y, m) => m === 9 && { cat: 'income', day: 31, title: 'ITR filing – audit cases', desc: `Income tax return for ${fy(y - 1)} for companies and audited businesses.`, who: 'Companies, and firms / individuals whose accounts are audited.' },
  (y, m) => m === 10 && { cat: 'income', day: 30, title: 'ITR filing – transfer pricing cases', desc: `Return for ${fy(y - 1)} for taxpayers who must file Form 3CEB.`, who: 'Taxpayers with international or specified domestic transactions.' },
  (y, m) => m === 11 && { cat: 'income', day: 31, title: 'Belated / revised ITR', desc: `Last date to file a belated or revised return for ${fy(y - 1)} (late fee applies to belated returns).`, who: 'Anyone who missed the original due date or needs to correct a return.' },

  // ---------- PF / ESI ----------
  (y, m) => ({ cat: 'labour', day: 15, title: 'PF & ESI payment and return', desc: `Pay EPF and ESI contributions and file the ECR for ${monthLabel(prevMonth(y, m))}.`, who: 'Employers registered under EPF and ESI.' }),

  // ---------- Company / LLP (ROC) ----------
  (y, m) => m === 3 && { cat: 'company', day: 30, title: 'MSME-1 (Oct–Mar)', desc: `Half-yearly return of dues to MSME suppliers pending over 45 days (October ${y - 1} – March ${y}).`, who: 'Companies that owe money to micro or small enterprises.' },
  (y, m) => m === 4 && { cat: 'company', day: 30, title: 'LLP Form 11 (annual return)', desc: `Annual return of the LLP for ${fy(y - 1)}.`, who: 'Every LLP.' },
  (y, m) => m === 5 && { cat: 'company', day: 30, title: 'DPT-3 (return of deposits)', desc: `Return of deposits and outstanding loans as on 31 March ${y}.`, who: 'Companies (other than government companies) with loans or deposits.' },
  (y, m) => m === 8 && { cat: 'company', day: 30, title: 'DIR-3 KYC', desc: 'Yearly KYC of every person holding a DIN (director identification number).', who: 'All directors and designated partners.' },
  (y, m) => m === 8 && { cat: 'company', day: 30, title: 'Annual General Meeting (AGM)', desc: `Hold the AGM and adopt accounts for ${fy(y - 1)}.`, who: 'Every company (except one person companies).' },
  (y, m) => m === 9 && { cat: 'company', day: 14, title: 'ADT-1 (auditor appointment)', desc: 'Inform the ROC about auditor appointment within 15 days of the AGM.', who: 'Companies that appointed or reappointed an auditor at the AGM.' },
  (y, m) => m === 9 && { cat: 'company', day: 30, title: 'LLP Form 8 (accounts & solvency)', desc: `Statement of account and solvency for ${fy(y - 1)}.`, who: 'Every LLP.' },
  (y, m) => m === 9 && { cat: 'company', day: 30, title: 'AOC-4 (financial statements)', desc: `File audited financial statements for ${fy(y - 1)} within 30 days of the AGM.`, who: 'Every company.' },
  (y, m) => m === 9 && { cat: 'company', day: 31, title: 'MSME-1 (Apr–Sep)', desc: `Half-yearly return of dues to MSME suppliers (April – September ${y}).`, who: 'Companies that owe money to micro or small enterprises.' },
  (y, m) => m === 10 && { cat: 'company', day: 29, title: 'MGT-7 / MGT-7A (annual return)', desc: `Annual return of the company for ${fy(y - 1)} within 60 days of the AGM.`, who: 'Every company (MGT-7A for small companies and OPCs).' },
];

const pad = (n) => String(n).padStart(2, '0');
export const isoDate = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

/** All due dates in month m (0-11) of year y, optionally limited to some categories. */
export function dueDates(y, m, cats) {
  const last = new Date(y, m + 1, 0).getDate();
  return RULES.map((r) => r(y, m)).filter(Boolean)
    .filter((it) => !cats || cats.includes(it.cat))
    .map((it) => {
      const day = Math.min(it.day, last);
      const date = isoDate(y, m, day);
      return { ...it, day, date, id: `${it.cat}-${it.title}-${date}` };
    })
    .sort((a, b) => a.day - b.day || a.cat.localeCompare(b.cat));
}

/** Next `count` due dates from today. */
export function upcoming(cats, count = 6, from = new Date()) {
  const out = [];
  const today = isoDate(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 14 && out.length < count; i++) {
    const d = new Date(from.getFullYear(), from.getMonth() + i, 1);
    out.push(...dueDates(d.getFullYear(), d.getMonth(), cats).filter((x) => x.date >= today));
  }
  return out.slice(0, count);
}

export const daysUntil = (date, from = new Date()) => {
  const [y, m, d] = date.split('-').map(Number);
  const a = Date.UTC(y, m - 1, d);
  const b = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((a - b) / 864e5);
};

export const fmtDue = (date) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

/** Link that opens Google Calendar with the event filled in (nothing is sent until the user saves). */
export function googleCalendarLink(it) {
  const start = it.date.replace(/-/g, '');
  const [y, m, d] = it.date.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10).replace(/-/g, '');
  const p = new URLSearchParams({ action: 'TEMPLATE', text: `Due: ${it.title}`, dates: `${start}/${next}`, details: `${it.desc}\n\nWho: ${it.who}\n\nNeed help? https://www.registernow.in/contact` });
  return `https://calendar.google.com/calendar/render?${p}`;
}

/** .ics file with all given due dates (works with Google, Outlook and Apple calendars). */
export function icsFile(items) {
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RegisterNow//Compliance Calendar//EN', 'CALSCALE:GREGORIAN'];
  for (const it of items) {
    const start = it.date.replace(/-/g, '');
    const [y, m, d] = it.date.split('-').map(Number);
    const end = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10).replace(/-/g, '');
    lines.push('BEGIN:VEVENT', `UID:${it.id.replace(/[^a-z0-9-]/gi, '')}@registernow.in`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${esc(`Due: ${it.title}`)}`, `DESCRIPTION:${esc(`${it.desc} Who: ${it.who}`)}`,
      'BEGIN:VALARM', 'TRIGGER:-P2D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(it.title)}`, 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
