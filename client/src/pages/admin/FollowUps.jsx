import { useEffect, useState } from 'react';
import { AlarmClock, CalendarCheck2, CalendarClock, CalendarDays, CheckCircle2, Plus, Search, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatCard, Modal } from '../../components/ui';
import { FollowUpForm, FollowUpItem, TYPES, TypeBadge, useFollowUpSummary } from '../../components/FollowUps';

const TABS = [
  ['overdue', 'Overdue'], ['today', 'Today'], ['upcoming', 'Upcoming'], ['nodate', 'No date'], ['done', 'Done'],
];

/** Pick the record a new follow-up is about (or none, for a general to-do). */
function RecordPicker({ value, onChange }) {
  const [term, setTerm] = useState('');
  const [found, setFound] = useState([]);
  useEffect(() => {
    if (term.trim().length < 2) { setFound([]); return undefined; }
    const t = setTimeout(() => api.get('/admin/crm/search', { params: { q: term } }).then((r) => setFound(r.data)).catch(() => setFound([])), 250);
    return () => clearTimeout(t);
  }, [term]);
  if (value) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/60 p-2.5">
        <TypeBadge type={value.type} /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{value.label}</span>
        <button type="button" className="btn-ghost btn-sm !px-2" onClick={() => onChange(null)} aria-label="Remove"><X className="h-4 w-4" /></button>
      </div>
    );
  }
  return (
    <div>
      <label className="has-icon block"><Search className="field-icon" aria-hidden="true" />
        <input className="input" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search enquiry, customer, partner, lead or order (name / phone / email)…" aria-label="Find a record" />
      </label>
      {found.length > 0 && (
        <ul className="mt-2 max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 bg-white">
          {found.map((r) => (
            <li key={`${r.type}-${r.id}`}><button type="button" onClick={() => { onChange(r); setTerm(''); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-brand-50">
              <TypeBadge type={r.type} /><span className="min-w-0 flex-1 truncate text-sm font-medium">{r.label}</span><span className="text-xs text-slate-400">{r.sub}</span>
            </button></li>
          ))}
        </ul>
      )}
      <p className="mt-1.5 text-xs text-slate-400">Leave empty for a general to-do.</p>
    </div>
  );
}

export default function FollowUps() {
  const [summary, reloadSummary] = useFollowUpSummary();
  const [when, setWhen] = useState(null);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [record, setRecord] = useState(null);
  const c = summary?.counts;
  // Open on the most useful tab: overdue if any, else today, else upcoming.
  useEffect(() => { if (c && when === null) setWhen(c.overdue ? 'overdue' : c.today ? 'today' : 'upcoming'); }, [c, when]);
  const { data, loading, reload } = useFetch('/admin/crm/followups', { when: when || 'today', type, search }, []);
  const changed = () => { reload(); reloadSummary(); window.dispatchEvent(new Event('rn-followups-changed')); };

  return (
    <>
      <PageHeader title="Follow-ups" subtitle="Reminders for calls, documents and payments on enquiries, customers, partners, leads and orders."
        actions={<button className="btn-primary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add follow-up</button>} />

      <div className="stagger mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <button onClick={() => setWhen('overdue')} className="text-left"><StatCard icon={AlarmClock} label="Overdue" value={c?.overdue ?? '—'} tone="red" /></button>
        <button onClick={() => setWhen('today')} className="text-left"><StatCard icon={CalendarClock} label="Due today" value={c?.today ?? '—'} tone="amber" /></button>
        <button onClick={() => setWhen('upcoming')} className="text-left"><StatCard icon={CalendarDays} label="Upcoming" value={c?.upcoming ?? '—'} tone="brand" /></button>
        <button onClick={() => setWhen('done')} className="text-left"><StatCard icon={CheckCircle2} label="Done this week" value={c?.done_week ?? '—'} tone="green" /></button>
      </div>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="tab-row !mb-0" role="tablist" aria-label="When">
          {TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={when === id} className={`tab-chip ${when === id ? 'is-on' : ''}`} onClick={() => setWhen(id)}>{label}{id === 'overdue' && c?.overdue ? ` (${c.overdue})` : id === 'today' && c?.today ? ` (${c.today})` : ''}</button>)}
        </div>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row lg:justify-end">
          <select className="input sm:w-56" value={type} onChange={(e) => setType(e.target.value)} aria-label="Record type">
            <option value="">All records</option>
            {Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
          </select>
          <label className="has-icon block sm:w-72"><Search className="field-icon" aria-hidden="true" /><input className="input" placeholder="Search notes or names…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search follow-ups" /></label>
        </div>
      </div>

      {loading || when === null ? <PageLoader /> : data.length ? (
        <div className="grid gap-3 xl:grid-cols-2">{data.map((f) => <FollowUpItem key={f.id} f={f} onChanged={changed} />)}</div>
      ) : (
        <Empty title={when === 'overdue' ? 'Nothing overdue 🎉' : when === 'today' ? 'Nothing due today' : when === 'done' ? 'Nothing done yet' : 'No follow-ups here'}
          text="Add a reminder here, or from the 📅 button on any enquiry, customer, partner, lead or order." />
      )}

      <Modal open={adding} onClose={() => { setAdding(false); setRecord(null); }} title="Add follow-up" size="max-w-xl">
        <div className="space-y-4">
          <div><p className="label">About</p><RecordPicker value={record} onChange={setRecord} /></div>
          <FollowUpForm record={record} onSaved={() => { setAdding(false); setRecord(null); changed(); }} />
          <p className="flex items-center gap-1.5 text-xs text-slate-500"><CalendarCheck2 className="h-4 w-4" /> When a reminder is due it shows in the 🔔 bell at the top, on the Overview page, and is emailed to the admin.</p>
        </div>
      </Modal>
    </>
  );
}
