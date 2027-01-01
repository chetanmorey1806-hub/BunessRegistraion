import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty } from '../../components/ui';
import { ActivityList, TYPES } from '../../components/FollowUps';

const dayName = (d) => {
  const x = new Date(String(d).replace(' ', 'T'));
  const key = x.toDateString();
  const today = new Date();
  const yest = new Date(Date.now() - 864e5);
  if (key === today.toDateString()) return 'Today';
  if (key === yest.toDateString()) return 'Yesterday';
  return x.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

/** Everything that happened: new enquiries, sign-ups, applications, status changes, payments, documents. */
export default function Activity() {
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const { data, loading } = useFetch('/admin/crm/activity', { type, search, from, to, limit: 300 }, []);
  const days = useMemo(() => {
    const map = new Map();
    data.forEach((a) => { const k = dayName(a.created_at); if (!map.has(k)) map.set(k, []); map.get(k).push(a); });
    return [...map.entries()];
  }, [data]);

  return (
    <>
      <PageHeader title="Activity" subtitle="Every update in one place: new enquiries, customers, partner applications, leads, orders, status changes, payments and documents." />
      <div className="mb-6 flex flex-col gap-3 lg:flex-row">
        <label className="has-icon block flex-1"><Search className="field-icon" aria-hidden="true" /><input className="input" placeholder="Search name, action or detail…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search activity" /></label>
        <select className="input lg:w-56" value={type} onChange={(e) => setType(e.target.value)} aria-label="Record type">
          <option value="">Everything</option>
          {Object.entries(TYPES).filter(([k]) => k !== 'general').map(([k, t]) => <option key={k} value={k}>{t.label}s</option>)}
        </select>
        <div className="flex gap-2">
          <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
          <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
        </div>
      </div>
      {loading ? <PageLoader /> : days.length ? (
        <div className="space-y-6">
          {days.map(([day, items]) => (
            <section key={day} className="card p-5 sm:p-6">
              <h2 className="mb-4 flex items-center justify-between font-bold">{day}<span className="text-xs font-medium text-slate-400">{items.length} update{items.length === 1 ? '' : 's'}</span></h2>
              <ActivityList items={items} />
            </section>
          ))}
        </div>
      ) : <Empty title="No activity found" text="Try a different filter or date." />}
    </>
  );
}
