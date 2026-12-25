import { Link } from 'react-router-dom';
import { ArrowRight, Check, Paperclip } from 'lucide-react';
import { fmtDate } from '../../lib/utils';

// Customer-friendly names for enquiry statuses
export const STEPS = [
  { key: 'new', label: 'Received' },
  { key: 'contacted', label: 'Expert assigned' },
  { key: 'converted', label: 'Work in progress' },
];
export const statusLabel = (s) => (s === 'closed' ? 'Closed' : STEPS.find((x) => x.key === s)?.label || s);
export const statusTone = (s) => ({
  new: 'bg-blue-100 text-blue-700', contacted: 'bg-indigo-100 text-indigo-700', converted: 'bg-emerald-100 text-emerald-700', closed: 'bg-slate-200 text-slate-700',
}[s] || 'bg-slate-100 text-slate-600');

export function Tracker({ status }) {
  if (status === 'closed') return <p className="text-xs text-slate-500">This request is closed. Need more help? Raise a new request.</p>;
  const at = Math.max(0, STEPS.findIndex((x) => x.key === status));
  return (
    <ol className="flex items-center">
      {STEPS.map((s, i) => (
        <li key={s.key} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
          <div className="flex flex-col items-center gap-1">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition ${i <= at ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30' : 'bg-slate-200 text-slate-500'} ${i === at ? 'ring-4 ring-brand-100' : ''}`}>
              {i < at ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`whitespace-nowrap text-[10px] font-semibold sm:text-[11px] ${i <= at ? 'text-brand-700' : 'text-slate-400'}`}>{s.label}</span>
          </div>
          {i < STEPS.length - 1 && <span className={`mx-1 mb-4 h-0.5 flex-1 rounded-full ${i < at ? 'bg-brand-500' : 'bg-slate-200'}`} />}
        </li>
      ))}
    </ol>
  );
}

export function RequestCard({ r }) {
  return (
    <div className="card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold text-slate-900">{r.service || 'General enquiry'}</p>
          <p className="text-xs text-slate-400">Request #{r.id} · {fmtDate(r.created_at)}</p>
        </div>
        <span className={`badge ${statusTone(r.status)}`}>{statusLabel(r.status)}</span>
      </div>
      {r.message && <p className="line-clamp-2 text-sm text-slate-500">{r.message}</p>}
      <Tracker status={r.status} />
      <Link to={`/account/requests/${r.id}`} className="group flex items-center justify-between rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100">
        <span className="flex items-center gap-2"><Paperclip className="h-4 w-4" /> {r.documents ? `Documents (${r.documents})` : r.status === 'closed' ? 'View details' : 'Upload documents'}</span>
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
