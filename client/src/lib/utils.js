import {
  Building2, Users, User, Handshake, Store, Receipt, FileSpreadsheet, Calculator, Percent,
  ShieldCheck, BookOpen, BadgeCheck, Award, Utensils, Globe, FileText, Landmark, Scale, Briefcase,
  Rocket, TrendingUp, PieChart, ClipboardCheck, Banknote, MapPin,
} from 'lucide-react';

export const ICONS = {
  Building2, Users, User, Handshake, Store, Receipt, FileSpreadsheet, Calculator, Percent,
  ShieldCheck, BookOpen, BadgeCheck, Award, Utensils, Globe, FileText, Landmark, Scale, Briefcase,
  Rocket, TrendingUp, PieChart, ClipboardCheck, Banknote, MapPin,
};
export const iconFor = (name) => ICONS[name] || FileText;

/** Where to go after login: the ?next= page, but only inside that role's own area (no open redirects). */
export const safeNext = (next, role) => {
  const area = role === 'customer' ? '/account' : `/${role}`;
  return typeof next === 'string' && (next === area || next.startsWith(`${area}/`) || next.startsWith(`${area}?`)) && !next.startsWith('//') ? next : null;
};

export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n || 0));

export const fmtDate = (d) =>
  d ? new Date(String(d).replace(' ', 'T')).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const fmtDateTime = (d) =>
  d ? new Date(String(d).replace(' ', 'T')).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export const humanize = (s) => String(s || '').replace(/_/g, ' ');

export const fileSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

const STATUS_COLORS = {
  // generic
  new: 'bg-blue-100 text-blue-700',
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  suspended: 'bg-slate-200 text-slate-700',
  contacted: 'bg-indigo-100 text-indigo-700',
  converted: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-slate-200 text-slate-700',
  // leads
  submitted: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-violet-100 text-violet-700',
  // commission
  not_eligible: 'bg-slate-100 text-slate-500',
  paid: 'bg-emerald-100 text-emerald-700',
  // white-label
  received: 'bg-blue-100 text-blue-700',
  documents_pending: 'bg-amber-100 text-amber-800',
  submitted_to_govt: 'bg-cyan-100 text-cyan-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  // support
  open: 'bg-amber-100 text-amber-800',
  answered: 'bg-emerald-100 text-emerald-700',
  // types
  referral: 'bg-brand-100 text-brand-700',
  whitelabel: 'bg-accent-400/25 text-amber-800',
  coworking: 'bg-teal-100 text-teal-700',
  urgent: 'bg-red-100 text-red-700',
  normal: 'bg-slate-100 text-slate-600',
};
export const statusClass = (s) => STATUS_COLORS[s] || 'bg-slate-100 text-slate-600';

export const LEAD_STATUSES = ['submitted', 'contacted', 'in_progress', 'converted', 'rejected'];
export const COMMISSION_STATUSES = ['not_eligible', 'pending', 'approved', 'paid'];
export const WL_STATUSES = ['received', 'documents_pending', 'in_progress', 'submitted_to_govt', 'completed', 'cancelled'];
export const ENQUIRY_STATUSES = ['new', 'contacted', 'converted', 'closed'];
export const PARTNER_STATUSES = ['pending', 'approved', 'rejected', 'suspended'];

export function toCSV(rows, columns) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = columns.map((c) => esc(c.label)).join(',');
  const body = rows.map((r) => columns.map((c) => esc(typeof c.value === 'function' ? c.value(r) : r[c.key])).join(',')).join('\n');
  return `${head}\n${body}`;
}

export function downloadCSV(filename, rows, columns) {
  const blob = new Blob([toCSV(rows, columns)], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
