// Calculation helpers for the public calculators.
// Income tax rules: FY 2025-26 (AY 2026-27), as per Budget 2025. Update here when slabs change.

export const TAX_YEAR_LABEL = 'FY 2025-26 (AY 2026-27)';

const INF = Infinity;
const NEW_SLABS = [[400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [INF, 0.30]];
const OLD_SLABS = {
  below60: [[250000, 0], [500000, 0.05], [1000000, 0.20], [INF, 0.30]],
  '60to80': [[300000, 0], [500000, 0.05], [1000000, 0.20], [INF, 0.30]],
  above80: [[500000, 0], [1000000, 0.20], [INF, 0.30]],
};
const SURCHARGE = [[5000000, 0.10], [10000000, 0.15], [20000000, 0.25], [50000000, 0.37]];

export const OLD_LIMITS = { c80: 150000, d80: 100000, homeLoan: 200000, nps: 50000 };

export const rupees = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
export const rupees2 = (n) => `₹${(Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const num = (v) => Math.max(0, Number(String(v ?? '').replace(/,/g, '')) || 0);

function slabTax(income, slabs) {
  let prev = 0;
  let tax = 0;
  const rows = [];
  for (const [upto, rate] of slabs) {
    const part = Math.max(0, Math.min(income, upto) - prev);
    rows.push({ from: prev, to: upto, rate, amount: part, tax: part * rate });
    tax += part * rate;
    prev = upto;
    if (income <= upto) break;
  }
  return { tax, rows };
}

function surchargeFor(income, tax, slabs, regime) {
  const table = SURCHARGE.map(([t, r]) => [t, regime === 'new' ? Math.min(r, 0.25) : r]);
  let idx = -1;
  table.forEach(([t], i) => { if (income > t) idx = i; });
  if (idx < 0) return 0;
  const [T, r] = table[idx];
  let sur = tax * r;
  // Marginal relief: extra tax + surcharge may not exceed the income above the threshold
  const prevRate = idx > 0 ? table[idx - 1][1] : 0;
  const atT = slabTax(T, slabs).tax;
  const cap = atT * (1 + prevRate) + (income - T);
  if (tax + sur > cap) sur = Math.max(0, cap - tax);
  return sur;
}

/**
 * regime: 'new' | 'old'
 * input: { age, salary, other, hra, c80, d80, homeLoan, nps, otherDed }
 */
export function incomeTax(regime, input) {
  const salary = num(input.salary);
  const other = num(input.other);
  const gross = salary + other;
  const std = salary > 0 ? Math.min(salary, regime === 'new' ? 75000 : 50000) : 0;
  let deductions = 0;
  if (regime === 'old') {
    deductions = Math.min(num(input.hra), salary)
      + Math.min(num(input.c80), OLD_LIMITS.c80)
      + Math.min(num(input.d80), OLD_LIMITS.d80)
      + Math.min(num(input.homeLoan), OLD_LIMITS.homeLoan)
      + Math.min(num(input.nps), OLD_LIMITS.nps)
      + num(input.otherDed);
  }
  const taxable = Math.max(0, Math.floor((gross - std - deductions) / 10) * 10);
  const slabs = regime === 'new' ? NEW_SLABS : OLD_SLABS[input.age] || OLD_SLABS.below60;
  const { tax, rows } = slabTax(taxable, slabs);

  // Section 87A rebate
  let rebate = 0;
  if (regime === 'new') {
    if (taxable <= 1200000) rebate = Math.min(tax, 60000);
    else rebate = Math.max(0, tax - (taxable - 1200000)); // marginal relief just above ₹12 lakh
  } else if (taxable <= 500000) {
    rebate = Math.min(tax, 12500);
  }
  const afterRebate = Math.max(0, tax - rebate);
  const surcharge = surchargeFor(taxable, afterRebate, slabs, regime);
  const cess = (afterRebate + surcharge) * 0.04;
  const total = Math.round(afterRebate + surcharge + cess);
  return { regime, gross, std, deductions, taxable, rows, tax, rebate, afterRebate, surcharge, cess, total, effective: gross ? (total / gross) * 100 : 0 };
}

/** GST: mode 'add' (amount excludes GST) or 'remove' (amount includes GST). */
export function gst(amount, rate, mode) {
  const a = num(amount);
  const r = num(rate) / 100;
  const base = mode === 'remove' ? a / (1 + r) : a;
  const tax = base * r;
  return { base, tax, total: base + tax, half: tax / 2 };
}

/** HRA exemption under section 10(13A), yearly amounts. */
export function hra({ basic, da, hraReceived, rent, metro }) {
  const salary = num(basic) + num(da);
  const a = num(hraReceived);
  const b = Math.max(0, num(rent) - 0.1 * salary);
  const c = salary * (metro ? 0.5 : 0.4);
  const exempt = Math.max(0, Math.min(a, b, c));
  return { a, b, c, exempt, taxable: Math.max(0, a - exempt), salary };
}

/** Loan EMI with yearly breakdown. */
export function emi(principal, ratePa, months) {
  const P = num(principal);
  const n = Math.max(1, Math.round(num(months)));
  const r = num(ratePa) / 12 / 100;
  const pay = r ? (P * r * (1 + r) ** n) / ((1 + r) ** n - 1) : P / n;
  const years = [];
  let bal = P;
  for (let i = 1; i <= n; i++) {
    const interest = bal * r;
    const princ = Math.min(bal, pay - interest);
    bal = Math.max(0, bal - princ);
    const y = Math.ceil(i / 12);
    years[y - 1] ||= { year: y, principal: 0, interest: 0, balance: 0 };
    years[y - 1].principal += princ;
    years[y - 1].interest += interest;
    years[y - 1].balance = bal;
  }
  const total = pay * n;
  return { emi: pay, total, interest: total - P, principal: P, years };
}
