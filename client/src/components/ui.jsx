import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { X, Loader2, Inbox, Eye, EyeOff } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { statusClass, humanize } from '../lib/utils';
import { CountUp } from './motion';

export function Seo({ title, description, path = '', jsonLd }) {
  const full = title ? `${title} | RegisterNow` : 'RegisterNow | Company Registration, GST & Compliance Services';
  return (
    <Helmet>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      <link rel="canonical" href={`https://www.registernow.in${path}`} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}

export function StatusBadge({ status }) {
  const live = ['new', 'pending', 'open', 'submitted', 'urgent', 'documents_pending'].includes(status);
  return <span className={`badge gap-1.5 ${statusClass(status)}`}>{live && <span className="live-dot" aria-hidden="true" />}{humanize(status)}</span>;
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`h-5 w-5 animate-spin ${className}`} />;
}

/** Shimmering placeholder in the shape of a portal page. */
function PortalSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <div className="space-y-2"><div className="skeleton h-7 w-52" /><div className="skeleton h-4 w-72 max-w-full" /></div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
      <div className="card space-y-4 p-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex items-center gap-3"><div className="skeleton h-10 w-10 shrink-0 rounded-full" /><div className="flex-1 space-y-2"><div className="skeleton h-3.5 w-2/5" /><div className="skeleton h-3 w-3/4" /></div></div>)}</div>
    </div>
  );
}

export function PageLoader() {
  if (/^\/(admin|partner|account)(\/|$)/.test(window.location.pathname)) return <PortalSkeleton />;
  return (
    <div role="status" aria-label="Loading" className="flex min-h-[60vh] items-center justify-center">
      <span className="brand-loader"><img src="/images/logo-mark.png" alt="" className="h-9 w-9 object-contain" /></span>
    </div>
  );
}

export function Empty({ title = 'Nothing here yet', text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <Inbox className="mb-3 h-10 w-10 animate-float text-slate-300" />
      <p className="font-semibold text-slate-800">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 [animation-duration:.25s] p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div className={`modal-panel max-h-[92vh] w-full ${size} overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl`} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

const STAT_TONES = {
  brand: ['from-brand-500 to-brand-700', '90 63 220'],
  green: ['from-emerald-400 to-emerald-600', '16 185 129'],
  amber: ['from-amber-400 to-orange-500', '245 158 11'],
  violet: ['from-violet-500 to-fuchsia-600', '139 92 246'],
  red: ['from-rose-400 to-red-600', '239 68 68'],
  cyan: ['from-cyan-400 to-teal-600', '6 182 212'],
};

export function StatCard({ icon: Icon, label, value, hint, tone = 'brand' }) {
  const [grad, glow] = STAT_TONES[tone] || STAT_TONES.brand;
  const plain = typeof value === 'string' || typeof value === 'number';
  return (
    <div className="stat-card card flex h-full flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5" style={{ '--glow': glow }}>
      {Icon && <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${grad}`}><Icon className="h-5 w-5" /></div>}
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
        <p className="mt-0.5 break-words text-xl font-extrabold text-slate-900 sm:text-2xl">{plain ? <CountUp value={value} duration={900} /> : value}</p>
        {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
      </div>
      <span className={`stat-bar bg-gradient-to-r ${grad}`} aria-hidden="true" />
    </div>
  );
}

/** Label + control. Pass `icon` (a lucide icon) to show it inside the input. */
export function Field({ label, children, className = '', required, icon, hint }) {
  return (
    <label className={`field field-in block ${className}`}>
      <span className="label">{label}{required && <span className="text-red-500"> *</span>}</span>
      {icon ? <InputIcon icon={icon}>{children}</InputIcon> : children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

/** Puts an icon inside the left edge of an input / select / textarea. */
export function InputIcon({ icon: Icon, children, top = false, className = '' }) {
  return (
    <div className={`has-icon ${top ? 'top' : ''} ${className}`}>
      <Icon className="field-icon" aria-hidden="true" />
      {children}
    </div>
  );
}

/** Password input with a show / hide button. */
export function PasswordInput({ className = '', ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className={`input pr-11 ${className}`} />
      <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-brand-600" aria-label={show ? 'Hide password' : 'Show password'} tabIndex={-1}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

/** Animated "done" tick used after a form is sent. */
export function SuccessTick({ className = 'h-16 w-16' }) {
  return (
    <span className={`animate-pop-in mx-auto flex items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ${className}`}>
      <svg viewBox="0 0 24 24" className="success-check h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-head mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Simple horizontal bar list used in reports / dashboards. */
export function BarList({ data, color = 'bg-brand-500' }) {
  const max = Math.max(1, ...data.map((d) => Number(d.value)));
  if (!data.length) return <p className="py-6 text-center text-sm text-slate-400">No data for this period.</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} className="group">
          <div className="mb-1 flex justify-between text-sm"><span className="capitalize text-slate-600">{humanize(d.label)}</span><span className="font-semibold text-slate-900">{d.value}</span></div>
          <div className="h-2 rounded-full bg-slate-100"><div className={`grow-x h-2 rounded-full ${color}`} style={{ width: `${(Number(d.value) / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
