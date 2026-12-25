import { useMemo, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { Percent, Landmark, Home as HomeIcon, Wallet, Info, CheckCircle2, ArrowRight, CalendarDays } from 'lucide-react';
import { Seo, Field } from '../../components/ui';
import PageHero from '../../components/PageHero';
import NotFound from '../NotFound';
import { gst, incomeTax, hra, emi, rupees, rupees2, num, OLD_LIMITS, TAX_YEAR_LABEL } from '../../lib/taxcalc';

export const CALCS = {
  gst: { title: 'GST Calculator', short: 'GST', icon: Percent, desc: 'Add or remove GST from any amount, with CGST, SGST and IGST split.' },
  'income-tax': { title: 'Income Tax Calculator', short: 'Income Tax', icon: Landmark, desc: `Compare old vs new tax regime for ${TAX_YEAR_LABEL}.` },
  hra: { title: 'HRA Exemption Calculator', short: 'HRA', icon: HomeIcon, desc: 'Find how much of your house rent allowance is tax-free.' },
  emi: { title: 'Loan EMI Calculator', short: 'EMI', icon: Wallet, desc: 'Monthly EMI, total interest and year-wise repayment for any loan.' },
};

/** Number input that shows Indian digit grouping (1,00,000) while typing. */
function Money({ value, onChange, placeholder = '0', prefix = '₹', ...rest }) {
  const [int, dec] = String(value ?? '').split('.');
  const show = value === '' ? '' : `${Number(int || 0).toLocaleString('en-IN')}${dec !== undefined ? `.${dec}` : ''}`;
  return (
    <div className="relative">
      {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">{prefix}</span>}
      <input
        className={`input ${prefix ? 'pl-8' : ''} font-semibold`}
        inputMode="decimal"
        value={show}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/^0+(?=\d)/, ''))}
        {...rest}
      />
    </div>
  );
}

function Seg({ options, value, onChange }) {
  return (
    <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
      {options.map(([v, l]) => (
        <button type="button" key={v} onClick={() => onChange(v)} className={`flex-1 rounded-lg px-3 py-2 transition ${value === v ? 'bg-white text-brand-700 shadow' : 'text-slate-500 hover:text-slate-700'}`}>{l}</button>
      ))}
    </div>
  );
}

function ResultCard({ title, big, bigLabel, rows, children }) {
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-xl notranslate sm:p-8 lg:sticky lg:top-28" translate="no">
      <div className="absolute -right-16 -top-16 -z-10 h-48 w-48 rounded-full bg-accent-500/20 blur-3xl" />
      <p className="text-sm font-semibold uppercase tracking-widest text-accent-400">{title}</p>
      <p className="mt-1 text-sm text-brand-200">{bigLabel}</p>
      <p key={big} className="mt-1 animate-fade-in break-words text-4xl font-extrabold text-white sm:text-5xl">{big}</p>
      {rows && (
        <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
          {rows.filter(Boolean).map(([k, v, strong]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <dt className="text-brand-100">{k}</dt>
              <dd className={strong ? 'text-base font-extrabold text-accent-400' : 'font-semibold text-white'}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  );
}

/* ---------------- GST ---------------- */
const GST_RATES = [0.25, 3, 5, 18, 40];
function GstCalc() {
  const [amount, setAmount] = useState('10000');
  const [rate, setRate] = useState('18');
  const [mode, setMode] = useState('add');
  const [supply, setSupply] = useState('intra');
  const r = gst(amount, rate, mode);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="card space-y-5 p-6 sm:p-8">
        <Seg options={[['add', 'Add GST (price excludes GST)'], ['remove', 'Remove GST (price includes GST)']]} value={mode} onChange={setMode} />
        <Field label={mode === 'add' ? 'Amount before GST' : 'Amount including GST'}><Money value={amount} onChange={setAmount} /></Field>
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">GST rate</p>
          <div className="flex flex-wrap gap-2">
            {GST_RATES.map((g) => (
              <button type="button" key={g} onClick={() => setRate(String(g))} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${Number(rate) === g ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-700'}`}>{g}%</button>
            ))}
            <div className="relative w-28"><Money value={rate} onChange={setRate} prefix="" aria-label="Custom GST rate" /><span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">%</span></div>
          </div>
          <p className="mt-2 text-xs text-slate-400">Main slabs after the 2025 GST reform: 5% and 18%, with 40% for luxury and sin goods. 0.25% and 3% apply to rough diamonds and gold/jewellery.</p>
        </div>
        <Field label="Type of supply"><Seg options={[['intra', 'Within state (CGST + SGST)'], ['inter', 'Other state (IGST)']]} value={supply} onChange={setSupply} /></Field>
      </div>
      <ResultCard
        title="GST result" bigLabel="Total amount" big={rupees2(r.total)}
        rows={[
          ['Amount before GST', rupees2(r.base)],
          supply === 'intra' ? [`CGST (${num(rate) / 2}%)`, rupees2(r.half)] : [`IGST (${num(rate)}%)`, rupees2(r.tax)],
          supply === 'intra' && [`SGST (${num(rate) / 2}%)`, rupees2(r.half)],
          ['Total GST', rupees2(r.tax), true],
        ]}
      />
    </div>
  );
}

/* ---------------- Income tax ---------------- */
function TaxColumn({ res, best, label }) {
  return (
    <div className={`relative rounded-2xl p-5 ring-1 transition ${best ? 'bg-white/10 ring-accent-400' : 'ring-white/10'}`}>
      {best && <span className="absolute -top-3 left-4 flex items-center gap-1 rounded-full bg-accent-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-900"><CheckCircle2 className="h-3.5 w-3.5" /> Better for you</span>}
      <p className="text-sm font-semibold text-brand-100">{label}</p>
      <p className="mt-1 break-words text-xl font-extrabold text-white sm:text-2xl">{rupees(res.total)}</p>
      <p className="text-xs text-brand-200">Effective rate {res.effective.toFixed(1)}%</p>
    </div>
  );
}

function IncomeTaxCalc() {
  const [f, setF] = useState({ age: 'below60', salary: '1500000', other: '', hra: '', c80: '150000', d80: '25000', homeLoan: '', nps: '', otherDed: '' });
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const nw = useMemo(() => incomeTax('new', f), [f]);
  const old = useMemo(() => incomeTax('old', f), [f]);
  const [show, setShow] = useState('new');
  const sel = show === 'new' ? nw : old;
  const saving = Math.abs(nw.total - old.total);
  const bestNew = nw.total <= old.total;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="card space-y-6 p-6 sm:p-8">
        <div>
          <h3 className="mb-3 font-bold">Your income (yearly)</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Age group">
              <select className="input" value={f.age} onChange={(e) => set('age')(e.target.value)}>
                <option value="below60">Below 60 years</option><option value="60to80">60 to 80 years</option><option value="above80">Above 80 years</option>
              </select>
            </Field>
            <Field label="Gross salary / pension"><Money value={f.salary} onChange={set('salary')} /></Field>
            <Field label="Other income (interest, rent, business)" className="sm:col-span-2"><Money value={f.other} onChange={set('other')} /></Field>
          </div>
        </div>
        <div>
          <h3 className="font-bold">Deductions <span className="text-sm font-normal text-slate-400">(old regime only)</span></h3>
          <p className="mb-3 text-xs text-slate-400">The new regime allows only the standard deduction of ₹75,000 on salary.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="HRA exemption"><Money value={f.hra} onChange={set('hra')} /></Field>
            <Field label={`80C – PF, PPF, LIC, ELSS (max ${rupees(OLD_LIMITS.c80)})`}><Money value={f.c80} onChange={set('c80')} /></Field>
            <Field label="80D – health insurance"><Money value={f.d80} onChange={set('d80')} /></Field>
            <Field label={`Home loan interest (max ${rupees(OLD_LIMITS.homeLoan)})`}><Money value={f.homeLoan} onChange={set('homeLoan')} /></Field>
            <Field label={`80CCD(1B) – NPS (max ${rupees(OLD_LIMITS.nps)})`}><Money value={f.nps} onChange={set('nps')} /></Field>
            <Field label="Other deductions (80E, 80G, 80TTA…)"><Money value={f.otherDed} onChange={set('otherDed')} /></Field>
          </div>
          <Link to="/tools/calculators/hra" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">Don’t know your HRA exemption? Calculate it <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>

      <ResultCard title={`Tax for ${TAX_YEAR_LABEL}`} bigLabel={bestNew ? 'New regime saves you' : 'Old regime saves you'} big={rupees(saving)}>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <TaxColumn res={nw} best={bestNew} label="New regime" />
          <TaxColumn res={old} best={!bestNew} label="Old regime" />
        </div>
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="mb-3 flex rounded-xl bg-white/10 p-1 text-xs font-semibold">
            {[['new', 'New regime details'], ['old', 'Old regime details']].map(([v, l]) => (
              <button type="button" key={v} onClick={() => setShow(v)} className={`flex-1 rounded-lg px-2 py-1.5 transition ${show === v ? 'bg-white text-brand-800' : 'text-brand-100'}`}>{l}</button>
            ))}
          </div>
          <dl className="space-y-2 text-sm">
            {[
              ['Gross income', rupees(sel.gross)],
              ['Standard deduction', `− ${rupees(sel.std)}`],
              sel.deductions > 0 && ['Other deductions', `− ${rupees(sel.deductions)}`],
              ['Taxable income', rupees(sel.taxable)],
              ['Tax on slabs', rupees(sel.tax)],
              sel.rebate > 0 && ['Rebate u/s 87A', `− ${rupees(sel.rebate)}`],
              sel.surcharge > 0 && ['Surcharge', rupees(sel.surcharge)],
              ['Health & education cess (4%)', rupees(sel.cess)],
              ['Total tax payable', rupees(sel.total), true],
            ].filter(Boolean).map(([k, v, s]) => (
              <div key={k} className="flex justify-between gap-3"><dt className="text-brand-100">{k}</dt><dd className={s ? 'font-extrabold text-accent-400' : 'font-semibold text-white'}>{v}</dd></div>
            ))}
          </dl>
          <details className="mt-4 text-xs text-brand-100">
            <summary className="cursor-pointer font-semibold text-white">Slab-wise working</summary>
            <table className="mt-2 w-full">
              <tbody>{sel.rows.filter((r) => r.amount > 0).map((r) => (
                <tr key={r.from} className="border-t border-white/10"><td className="py-1.5">{rupees(r.from)} – {r.to === Infinity ? 'above' : rupees(r.to)}</td><td className="py-1.5 text-center">{Math.round(r.rate * 100)}%</td><td className="py-1.5 text-right font-semibold text-white">{rupees(r.tax)}</td></tr>
              ))}</tbody>
            </table>
          </details>
        </div>
      </ResultCard>
    </div>
  );
}

/* ---------------- HRA ---------------- */
function HraCalc() {
  const [f, setF] = useState({ basic: '50000', da: '', hraReceived: '20000', rent: '18000', metro: true });
  const [period, setPeriod] = useState('month');
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const mult = period === 'month' ? 12 : 1;
  const r = hra({ basic: num(f.basic) * mult, da: num(f.da) * mult, hraReceived: num(f.hraReceived) * mult, rent: num(f.rent) * mult, metro: f.metro });
  const per = period === 'month' ? 'per month' : 'per year';
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="card space-y-5 p-6 sm:p-8">
        <Seg options={[['month', 'Monthly amounts'], ['year', 'Yearly amounts']]} value={period} onChange={setPeriod} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Basic salary (${per})`}><Money value={f.basic} onChange={set('basic')} /></Field>
          <Field label={`Dearness allowance (${per})`}><Money value={f.da} onChange={set('da')} /></Field>
          <Field label={`HRA received (${per})`}><Money value={f.hraReceived} onChange={set('hraReceived')} /></Field>
          <Field label={`Rent paid (${per})`}><Money value={f.rent} onChange={set('rent')} /></Field>
        </div>
        <Field label="Do you live in Delhi, Mumbai, Kolkata or Chennai?"><Seg options={[[true, 'Yes – metro (50%)'], [false, 'No – non-metro (40%)']]} value={f.metro} onChange={set('metro')} /></Field>
        <div className="rounded-2xl bg-brand-50 p-4 text-sm text-slate-600 notranslate" translate="no">
          <p className="mb-2 font-semibold text-slate-800">Exemption is the lowest of (yearly):</p>
          <ol className="space-y-1">
            <li>1. Actual HRA received: <b>{rupees(r.a)}</b></li>
            <li>2. Rent paid minus 10% of basic + DA: <b>{rupees(r.b)}</b></li>
            <li>3. {f.metro ? '50%' : '40%'} of basic + DA: <b>{rupees(r.c)}</b></li>
          </ol>
          <p className="mt-2 text-xs text-slate-400">HRA exemption is available only in the old tax regime.</p>
        </div>
      </div>
      <ResultCard title="HRA result" bigLabel="Tax-free HRA (yearly)" big={rupees(r.exempt)} rows={[
        ['Tax-free HRA per month', rupees(r.exempt / 12)],
        ['Taxable HRA (yearly)', rupees(r.taxable)],
        ['HRA received (yearly)', rupees(r.a)],
        ['Exempt share', r.a ? `${Math.round((r.exempt / r.a) * 100)}%` : '—', true],
      ]} />
    </div>
  );
}

/* ---------------- EMI ---------------- */
function EmiCalc() {
  const [amount, setAmount] = useState('1000000');
  const [rate, setRate] = useState('9');
  const [years, setYears] = useState('10');
  const r = emi(amount, rate, num(years) * 12);
  const pct = r.total ? (r.principal / r.total) * 100 : 100;
  const slider = (label, value, set, min, max, step, fmt) => (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3"><span className="text-sm font-medium text-slate-700">{label}</span><span className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-700 notranslate" translate="no">{fmt(value)}</span></div>
      <input type="range" min={min} max={max} step={step} value={Math.min(num(value), max)} onChange={(e) => set(e.target.value)} className="w-full accent-brand-600" aria-label={label} />
    </div>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="card space-y-6 p-6 sm:p-8">
        <Field label="Loan amount"><Money value={amount} onChange={setAmount} /></Field>
        {slider('Or drag to choose', amount, setAmount, 50000, 20000000, 50000, rupees)}
        {slider('Interest rate (yearly)', rate, setRate, 1, 24, 0.1, (v) => `${num(v).toFixed(1)}%`)}
        {slider('Tenure', years, setYears, 1, 30, 1, (v) => `${num(v)} year${num(v) === 1 ? '' : 's'}`)}
        <details className="rounded-2xl ring-1 ring-slate-200">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-700">Year-wise repayment</summary>
          <div className="max-h-72 overflow-auto px-4 pb-4">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white text-xs text-slate-400"><tr><th className="py-2 text-left">Year</th><th className="text-right">Principal</th><th className="text-right">Interest</th><th className="text-right">Balance</th></tr></thead>
              <tbody>{r.years.map((y) => (
                <tr key={y.year} className="border-t border-slate-100"><td className="py-1.5">{y.year}</td><td className="text-right">{rupees(y.principal)}</td><td className="text-right">{rupees(y.interest)}</td><td className="text-right font-semibold">{rupees(y.balance)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </details>
      </div>
      <ResultCard title="EMI result" bigLabel="Monthly EMI" big={rupees(r.emi)} rows={[
        ['Principal amount', rupees(r.principal)],
        ['Total interest', rupees(r.interest)],
        ['Total payment', rupees(r.total), true],
      ]}>
        <div className="mt-6 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0 rounded-full transition-all duration-500" style={{ background: `conic-gradient(var(--color-accent-500) 0 ${pct}%, rgb(255 255 255 / 0.18) ${pct}% 100%)` }}>
            <div className="absolute inset-3 rounded-full bg-brand-950" />
          </div>
          <div className="space-y-1.5 text-xs text-brand-100">
            <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent-500" />Principal {Math.round(pct)}%</p>
            <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-white/30" />Interest {100 - Math.round(pct)}%</p>
          </div>
        </div>
      </ResultCard>
    </div>
  );
}

const COMPONENTS = { gst: GstCalc, 'income-tax': IncomeTaxCalc, hra: HraCalc, emi: EmiCalc };

export default function Calculators() {
  const { calc = 'gst' } = useParams();
  const cfg = CALCS[calc];
  if (!cfg) return <NotFound />;
  const Calc = COMPONENTS[calc];
  return (
    <>
      <Seo title={cfg.title} description={`${cfg.desc} Free online calculator by RegisterNow.`} path={`/tools/calculators/${calc}`} />
      <PageHero eyebrow="Tools · Calculators" title={cfg.title} subtitle={cfg.desc} crumbs={[{ label: 'Tools', to: '/tools' }, { label: 'Calculators', to: '/tools/calculators' }, { label: cfg.short }]} image="/images/slide-tax.jpg" />
      <section className="section bg-soft">
        <div className="container-x">
          <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {Object.entries(CALCS).map(([slug, c]) => (
              <NavLink key={slug} to={`/tools/calculators/${slug}`} className={() => `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${slug === calc ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-700'}`}>
                <c.icon className="h-4 w-4" />{c.short}
              </NavLink>
            ))}
            <Link to="/tools/compliance-calendar" className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow transition hover:bg-accent-400"><CalendarDays className="h-4 w-4" /> Due-date calendar</Link>
          </div>
          <div key={calc} className="animate-fade-up"><Calc /></div>
          <p className="mt-8 flex items-start gap-2 rounded-2xl bg-white p-4 text-xs leading-relaxed text-slate-500 ring-1 ring-slate-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            Results are estimates for guidance only, based on the general rules{calc === 'income-tax' ? ` for ${TAX_YEAR_LABEL}` : ''}. Special cases (capital gains, special-rate income, exemptions and state rules) are not covered. Please talk to our experts before you file or make a financial decision.
          </p>
        </div>
      </section>
    </>
  );
}
