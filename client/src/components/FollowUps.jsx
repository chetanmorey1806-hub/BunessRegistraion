import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bell, BellRing, CalendarClock, Check, Clock, History, NotebookPen, RotateCcw, Trash2, AlarmClock,
  Inbox, UserRound, Handshake, UserPlus, ClipboardList, LifeBuoy, Pin,
} from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { fmtDateTime } from '../lib/utils';
import { Modal, Spinner } from './ui';

/* ---------- Record types ---------- */

export const TYPES = {
  enquiry: { label: 'Enquiry', icon: Inbox, tone: 'bg-brand-50 text-brand-700', link: () => '/admin/enquiries' },
  customer: { label: 'Customer', icon: UserRound, tone: 'bg-sky-50 text-sky-700', link: () => '/admin/customers' },
  partner: { label: 'Partner', icon: Handshake, tone: 'bg-violet-50 text-violet-700', link: () => '/admin/partners' },
  lead: { label: 'Referral lead', icon: UserPlus, tone: 'bg-emerald-50 text-emerald-700', link: () => '/admin/leads' },
  request: { label: 'White-label order', icon: ClipboardList, tone: 'bg-amber-50 text-amber-700', link: (id) => `/admin/requests/${id}` },
  partner_enquiry: { label: 'Partner question', icon: LifeBuoy, tone: 'bg-cyan-50 text-cyan-700', link: () => '/admin/partner-enquiries' },
  general: { label: 'General', icon: Pin, tone: 'bg-slate-100 text-slate-700', link: () => null },
};
export const typeOf = (t) => TYPES[t] || TYPES.general;

export function TypeBadge({ type }) {
  const t = typeOf(type);
  return <span className={`badge inline-flex items-center gap-1 ${t.tone}`}><t.icon className="h-3 w-3" />{t.label}</span>;
}

/* ---------- Dates ---------- */

const parse = (d) => new Date(String(d).replace(' ', 'T'));
const pad = (n) => String(n).padStart(2, '0');
/** A Date as the value of a datetime-local input, in the browser's time. */
export const toInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const at = (days, hour = 10) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d; };
const inHours = (h) => { const d = new Date(Date.now() + h * 36e5); d.setMinutes(0, 0, 0); return d; };

export const QUICK = [
  ['In 1 hour', () => inHours(1)],
  ['Tomorrow 10 AM', () => at(1)],
  ['In 3 days', () => at(3)],
  ['Next week', () => at(7)],
];

/** "Overdue by 2 days", "Today, 4:30 pm", "Tomorrow, 10:00 am", "in 5 days". */
export function dueText(due) {
  if (!due) return { text: 'No date', tone: 'text-slate-400' };
  const d = parse(due);
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(d) - startOf(new Date())) / 864e5);
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  if (days < 0) return { text: `Overdue by ${-days} day${days === -1 ? '' : 's'}`, tone: 'text-red-600', overdue: true };
  if (days === 0) return { text: `Today, ${time}`, tone: d < new Date() ? 'text-red-600' : 'text-amber-600', today: true };
  if (days === 1) return { text: `Tomorrow, ${time}`, tone: 'text-brand-600' };
  return { text: `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${time} · in ${days} days`, tone: 'text-slate-500' };
}

export function ago(d) {
  const s = (Date.now() - parse(d).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} day${s < 2 * 86400 ? '' : 's'} ago`;
  return fmtDateTime(d);
}

/* ---------- Add a note / follow-up ---------- */

/** record: { type, id, label } or null for a general to-do. */
export function FollowUpForm({ record, onSaved, compact = false }) {
  const [note, setNote] = useState('');
  const [due, setDue] = useState(toInput(at(1)));
  const [remind, setRemind] = useState(true);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/admin/crm/followups', {
        entity_type: record?.type || 'general', entity_id: record?.id, entity_label: record?.label,
        note, due_at: remind ? due : null, kind: remind ? 'followup' : 'note',
      });
      toast.success(data.message);
      setNote('');
      onSaved?.();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className={`space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 ${compact ? 'p-3' : 'p-4'}`}>
      <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} required maxLength={2000}
        placeholder={remind ? 'What needs to be done? e.g. Call back about the GST documents' : 'Write a note, e.g. Client prefers calls after 5 pm'} aria-label="Note" />
      <div className="flex flex-wrap items-center gap-2">
        <div className="tab-row !mb-0" role="tablist" aria-label="Type">
          <button type="button" role="tab" aria-selected={remind} onClick={() => setRemind(true)} className={`tab-chip !py-1.5 ${remind ? 'is-on' : ''}`}><AlarmClock className="h-4 w-4" /> Reminder</button>
          <button type="button" role="tab" aria-selected={!remind} onClick={() => setRemind(false)} className={`tab-chip !py-1.5 ${!remind ? 'is-on' : ''}`}><NotebookPen className="h-4 w-4" /> Just a note</button>
        </div>
      </div>
      {remind && (
        <div className="space-y-2">
          <input type="datetime-local" className="input" value={due} onChange={(e) => setDue(e.target.value)} required aria-label="Remind me on" />
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map(([label, fn]) => <button key={label} type="button" onClick={() => setDue(toInput(fn()))} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:text-brand-700 hover:ring-brand-200">{label}</button>)}
          </div>
        </div>
      )}
      <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : remind ? <CalendarClock className="h-4 w-4" /> : <NotebookPen className="h-4 w-4" />} {remind ? 'Set reminder' : 'Save note'}</button>
    </form>
  );
}

/* ---------- One follow-up row ---------- */

export function FollowUpItem({ f, onChanged, showRecord = true }) {
  const [busy, setBusy] = useState(false);
  const done = f.status === 'done';
  const due = dueText(f.due_at);
  const patch = async (body) => {
    setBusy(true);
    try { const { data } = await api.patch(`/admin/crm/followups/${f.id}`, body); toast.success(data.message); onChanged?.(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm('Delete this follow-up?')) return;
    try { await api.delete(`/admin/crm/followups/${f.id}`); onChanged?.(); } catch (err) { toast.error(errMsg(err)); }
  };
  const link = typeOf(f.entity_type).link(f.entity_id);
  return (
    <div className={`flex gap-3 rounded-2xl border p-3.5 transition ${done ? 'border-slate-100 bg-slate-50/60 opacity-70' : due.overdue ? 'border-red-200 bg-red-50/40' : 'border-slate-200 bg-white'}`}>
      <button onClick={() => patch({ status: done ? 'open' : 'done' })} disabled={busy} title={done ? 'Reopen' : 'Mark as done'} aria-label={done ? 'Reopen' : 'Mark as done'}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 hover:border-emerald-500 hover:bg-emerald-50'}`}>
        {busy ? <Spinner className="h-3 w-3" /> : done && <Check className="h-3.5 w-3.5" />}
      </button>
      <div className="min-w-0 flex-1">
        {showRecord && (
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <TypeBadge type={f.entity_type} />
            {f.entity_label && (link ? <Link to={link} className="truncate text-sm font-semibold text-slate-900 hover:text-brand-700">{f.entity_label}</Link> : <span className="truncate text-sm font-semibold text-slate-900">{f.entity_label}</span>)}
          </div>
        )}
        <p className={`whitespace-pre-line text-sm ${done ? 'text-slate-500 line-through' : 'text-slate-700'}`}>{f.note}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {f.kind === 'note'
            ? <span className="inline-flex items-center gap-1 text-slate-400"><NotebookPen className="h-3.5 w-3.5" /> Note · {ago(f.created_at)}</span>
            : done ? <span className="text-emerald-600">Done {f.done_at ? ago(f.done_at) : ''}</span>
              : <span className={`inline-flex items-center gap-1 font-semibold ${due.tone}`}><Clock className="h-3.5 w-3.5" />{due.text}</span>}
          {f.created_by && <span className="text-slate-400">by {f.created_by}</span>}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-1 sm:flex-row sm:items-start">
        {!done && f.kind === 'followup' && <button onClick={() => patch({ due_at: toInput(at(1)) })} disabled={busy} className="btn-ghost btn-sm !px-2" title="Remind me tomorrow"><RotateCcw className="h-4 w-4" /></button>}
        <button onClick={remove} className="btn-ghost btn-sm !px-2 text-red-600" title="Delete" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

/* ---------- Activity row ---------- */

export function ActivityItem({ a, showRecord = true }) {
  const t = typeOf(a.entity_type);
  const link = a.action !== 'Deleted' ? t.link(a.entity_id) : null;
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${t.tone}`}><t.icon className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm text-slate-700">
          <b className="text-slate-900">{a.action}</b>
          {showRecord && a.entity_label && <> · {link ? <Link to={link} className="font-medium text-brand-700 hover:underline">{a.entity_label}</Link> : <span className="font-medium">{a.entity_label}</span>}</>}
        </p>
        {a.detail && <p className="text-xs text-slate-500">{a.detail}</p>}
        <p className="mt-0.5 text-[11px] text-slate-400" title={fmtDateTime(a.created_at)}>{ago(a.created_at)}{a.actor ? ` · by ${a.actor}` : ''}</p>
      </div>
    </li>
  );
}

export function ActivityList({ items, showRecord = true, empty = 'Nothing has happened yet.' }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="relative before:absolute before:bottom-2 before:left-4 before:top-2 before:w-px before:bg-slate-200">
      {items.map((a) => <ActivityItem key={a.id} a={a} showRecord={showRecord} />)}
    </ul>
  );
}

/* ---------- Everything about one record ---------- */

export function RecordHistory({ type, id, label }) {
  const [data, setData] = useState(null);
  const load = () => api.get('/admin/crm/timeline', { params: { type, id } }).then((r) => setData(r.data)).catch((err) => toast.error(errMsg(err)));
  useEffect(() => { load(); }, [type, id]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = data?.followups.filter((f) => f.status === 'open') || [];
  const closed = data?.followups.filter((f) => f.status === 'done') || [];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <h3 className="flex items-center gap-2 font-bold"><CalendarClock className="h-5 w-5 text-brand-600" /> Follow-ups & notes</h3>
        <FollowUpForm record={{ type, id, label: data?.label || label }} onSaved={load} compact />
        {!data ? <Spinner className="mx-auto text-brand-600" /> : (
          <div className="space-y-2.5">
            {open.map((f) => <FollowUpItem key={f.id} f={f} onChanged={load} showRecord={false} />)}
            {closed.length > 0 && <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Done</p>}
            {closed.map((f) => <FollowUpItem key={f.id} f={f} onChanged={load} showRecord={false} />)}
            {!data.followups.length && <p className="py-4 text-center text-sm text-slate-400">No follow-ups yet.</p>}
          </div>
        )}
      </div>
      <div>
        <h3 className="mb-4 flex items-center gap-2 font-bold"><History className="h-5 w-5 text-brand-600" /> History</h3>
        {!data ? <Spinner className="mx-auto text-brand-600" /> : <ActivityList items={data.activity} showRecord={['customer', 'partner'].includes(type)} empty="No history yet." />}
      </div>
    </div>
  );
}

/** Small button that opens a record's follow-ups and history. */
export function HistoryButton({ type, id, label, className = 'btn-ghost btn-sm' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className} title="Follow-ups & history" aria-label={`Follow-ups and history for ${label}`}><CalendarClock className="h-4 w-4" /></button>
      {open && <Modal open onClose={() => setOpen(false)} title={`${typeOf(type).label}: ${label}`} size="max-w-4xl"><RecordHistory type={type} id={id} label={label} /></Modal>}
    </>
  );
}

/* ---------- Header bell ---------- */

export function useFollowUpSummary(every = 60000) {
  const [data, setData] = useState(null);
  const { pathname } = useLocation();
  const load = () => api.get('/admin/crm/summary').then((r) => setData(r.data)).catch(() => {});
  useEffect(() => {
    load();
    const t = setInterval(load, every);
    const onChange = () => load();
    window.addEventListener('rn-followups-changed', onChange);
    return () => { clearInterval(t); window.removeEventListener('rn-followups-changed', onChange); };
  }, [every, pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return [data, load];
}

export function FollowUpBell() {
  const [data, load] = useFollowUpSummary();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const due = (data?.counts.overdue || 0) + (data?.counts.today || 0);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  const Icon = due ? BellRing : Bell;
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={due ? `${due} follow-ups due` : 'Follow-ups'}
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${due ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'text-slate-500 hover:bg-slate-100'}`}>
        <Icon className={`h-5 w-5 ${due ? 'animate-pulse' : ''}`} />
        {due > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white ring-2 ring-white">{due > 99 ? '99+' : due}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="font-bold text-slate-900">Follow-ups due</p>
            <Link to="/admin/followups" onClick={() => setOpen(false)} className="text-sm font-semibold text-brand-600">View all</Link>
          </div>
          <div className="max-h-[60vh] space-y-2 overflow-y-auto p-3">
            {data?.due.length ? data.due.map((f) => <FollowUpItem key={f.id} f={f} onChanged={() => { load(); window.dispatchEvent(new Event('rn-followups-changed')); }} />)
              : <p className="py-6 text-center text-sm text-slate-400">Nothing due. {data?.counts.upcoming ? `${data.counts.upcoming} coming up.` : ''}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
