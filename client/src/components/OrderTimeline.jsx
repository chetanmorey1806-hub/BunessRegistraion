import { Check } from 'lucide-react';
import { humanize } from '../lib/utils';

const FLOW = ['received', 'documents_pending', 'in_progress', 'submitted_to_govt', 'completed'];

export default function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return <div className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">This order was cancelled.</div>;
  }
  const idx = FLOW.indexOf(status);
  return (
    <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0">
      {FLOW.map((s, i) => {
        const done = i < idx || status === 'completed';
        const current = i === idx && status !== 'completed';
        return (
          <li key={s} className="flex items-center gap-3 sm:flex-1 sm:flex-col sm:gap-2 sm:text-center">
            <div className="flex w-full items-center">
              <div className={`hidden h-0.5 flex-1 sm:block ${i === 0 ? 'invisible' : done || current ? 'bg-brand-600' : 'bg-slate-200'}`} />
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-brand-600 text-white' : current ? 'bg-brand-100 text-brand-700 ring-4 ring-brand-50' : 'bg-slate-100 text-slate-400'}`}>
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <div className={`hidden h-0.5 flex-1 sm:block ${i === FLOW.length - 1 ? 'invisible' : done ? 'bg-brand-600' : 'bg-slate-200'}`} />
            </div>
            <span className={`text-xs font-semibold capitalize sm:px-1 ${done || current ? 'text-slate-900' : 'text-slate-400'}`}>{humanize(s)}</span>
          </li>
        );
      })}
    </ol>
  );
}
