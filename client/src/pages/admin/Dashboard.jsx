import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, UsersRound, UserPlus, ClipboardList, Wallet, LifeBuoy, Hourglass, CheckCircle2, CalendarClock, History } from 'lucide-react';
import { FollowUpItem, ActivityList, useFollowUpSummary } from '../../components/FollowUps';
import { useFetch } from '../../lib/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Particles } from '../../components/motion';
import { PageLoader, StatCard, StatusBadge } from '../../components/ui';
import { inr, fmtDate } from '../../lib/utils';

const SERIES = [
  { key: 'enquiries', label: 'Enquiries', color: 'bg-brand-500' },
  { key: 'leads', label: 'Referral leads', color: 'bg-emerald-500' },
  { key: 'requests', label: 'WL orders', color: 'bg-accent-500' },
];

function TrendChart({ months }) {
  const [on, setOn] = useState(-1);
  const max = Math.max(1, ...months.flatMap((m) => SERIES.map((s) => Number(m[s.key]))));
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 text-xs">
        {SERIES.map((s) => <span key={s.key} className="flex items-center gap-1.5 text-slate-600"><span className={`h-2.5 w-2.5 rounded-sm ${s.color}`} />{s.label}</span>)}
      </div>
      <div className="flex gap-1 sm:gap-3" onMouseLeave={() => setOn(-1)}>
        {months.map((m, i) => (
          <button key={m.month} type="button" onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} onBlur={() => setOn(-1)}
            aria-label={`${m.month}: ${SERIES.map((s) => `${s.label} ${m[s.key]}`).join(', ')}`}
            className={`relative min-w-0 flex-1 rounded-xl px-1 pt-2 transition ${on === i ? 'bg-slate-100' : ''}`}>
            {on === i && (
              <span className={`chart-tip ${i === 0 ? 'left-0' : i === months.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
                {SERIES.map((s) => <span key={s.key} className="flex items-center gap-2"><span className={`h-2 w-2 rounded-sm ${s.color}`} /><span className="flex-1 text-left">{s.label}</span><b>{m[s.key]}</b></span>)}
              </span>
            )}
            <span className="flex h-52 items-end justify-center gap-[2px] border-b border-slate-200 sm:gap-1">
              {SERIES.map((s, k) => <span key={s.key} className={`grow-y w-full max-w-4 rounded-t ${s.color}`} style={{ height: `${(Number(m[s.key]) / max) * 100}%`, minHeight: Number(m[s.key]) ? 4 : 0, '--i': i * 2 + k }} />)}
            </span>
            <span className="block truncate py-2 text-center text-[11px] text-slate-500">{m.month.split(" ")[0]}<span className="hidden sm:inline"> {m.month.split(" ")[1]}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Greeting with the things that need attention today. */
function Welcome({ name, c }) {
  const hour = new Date().getHours();
  const todo = [
    [c.followups_due, 'follow-ups due', '/admin/followups'],
    [c.new_enquiries, 'new enquiries', '/admin/enquiries'],
    [c.pending_applications, 'partner applications', '/admin/partners'],
    [c.open_wl_requests, 'open orders', '/admin/requests'],
    [c.open_partner_enquiries, 'partner questions', '/admin/partner-enquiries'],
  ].filter(([n]) => n > 0);
  return (
    <div className="welcome mb-6 rounded-3xl bg-navy p-5 text-white sm:p-8">
      <Particles />
      <p className="text-sm text-brand-200">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'},</p>
      <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{name} <span className="wave">👋</span></h1>
      <p className="mt-2 text-sm text-brand-100 sm:text-base">{todo.length ? 'These need your attention:' : 'All caught up. Nothing is waiting for you.'}</p>
      {todo.length > 0 && (
        <div className="stagger mt-4 flex flex-wrap gap-2">
          {todo.map(([n, label, to]) => <Link key={to} to={to} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1.5 pl-1.5 pr-4 text-sm font-medium text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20"><span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-accent-500 px-1.5 text-xs font-bold text-slate-900">{n}</span>{label}</Link>)}
        </div>
      )}
    </div>
  );
}

/** Follow-ups that are due and the latest updates, at the top of the overview. */
function FollowUpsAndActivity() {
  const [data, reload] = useFollowUpSummary();
  if (!data) return null;
  const { counts: c } = data;
  const list = data.due.length ? data.due : data.next;
  const changed = () => { reload(); window.dispatchEvent(new Event('rn-followups-changed')); };
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-bold"><CalendarClock className="h-5 w-5 text-brand-600" /> {data.due.length ? 'Follow-ups due' : 'Next follow-ups'}</h2>
          <Link to="/admin/followups" className="text-sm font-semibold text-brand-600">View all</Link>
        </div>
        <div className="mb-4 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-red-50 px-3 py-1 text-red-700">{c.overdue} overdue</span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">{c.today} today</span>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">{c.upcoming} upcoming</span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">{c.done_week} done this week</span>
        </div>
        <div className="space-y-2.5">
          {list.map((f) => <FollowUpItem key={f.id} f={f} onChanged={changed} />)}
          {!list.length && <p className="py-6 text-center text-sm text-slate-400">No follow-ups planned. Use the 📅 button on any enquiry, customer or partner to set a reminder.</p>}
        </div>
      </div>
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 font-bold"><History className="h-5 w-5 text-brand-600" /> Latest updates</h2><Link to="/admin/activity" className="text-sm font-semibold text-brand-600">View all</Link></div>
        <ActivityList items={data.activity.slice(0, 8)} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading } = useFetch('/admin/dashboard');
  if (loading || !data) return <PageLoader />;
  const c = data.counts;

  return (
    <>
      <Welcome name={user?.name || 'Admin'} c={c} />
      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Link to="/admin/enquiries"><StatCard icon={Inbox} label="Website enquiries" value={c.enquiries} hint={`${c.new_enquiries} new`} /></Link>
        <Link to="/admin/partners"><StatCard icon={UsersRound} label="Active partners" value={c.active_partners} hint={`${c.pending_applications} applications pending`} tone="violet" /></Link>
        <Link to="/admin/leads"><StatCard icon={UserPlus} label="Referral leads" value={c.leads} hint={`${c.converted_leads} converted`} tone="green" /></Link>
        <Link to="/admin/requests"><StatCard icon={ClipboardList} label="White-label orders" value={c.wl_requests} hint={`${c.open_wl_requests} open`} tone="amber" /></Link>
        <StatCard icon={Hourglass} label="Commission due" value={inr(c.commission_due)} tone="red" />
        <StatCard icon={Wallet} label="Commission paid" value={inr(c.commission_paid)} tone="green" />
        <Link to="/admin/partner-enquiries"><StatCard icon={LifeBuoy} label="Open partner enquiries" value={c.open_partner_enquiries} tone="cyan" /></Link>
        <StatCard icon={CheckCircle2} label="Lead conversion" value={c.leads ? `${Math.round((c.converted_leads / c.leads) * 100)}%` : '—'} tone="brand" />
      </div>

      <FollowUpsAndActivity />

      <div className="card mt-6 p-4 sm:p-6">
        <h2 className="mb-4 font-bold">Last 6 months</h2>
        <TrendChart months={data.months} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Latest enquiries</h2><Link to="/admin/enquiries" className="text-sm font-semibold text-brand-600">View all</Link></div>
          <ul className="stagger divide-y divide-slate-100">
            {data.recentEnquiries.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div><p className="font-medium text-slate-900">{e.name}</p><p className="text-xs text-slate-500">{e.service || 'General'} · {e.phone}</p></div>
                <div className="text-right"><StatusBadge status={e.status} /><p className="mt-1 text-xs text-slate-400">{fmtDate(e.created_at)}</p></div>
              </li>
            ))}
            {!data.recentEnquiries.length && <li className="py-6 text-center text-sm text-slate-400">No enquiries yet.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Latest partner applications</h2><Link to="/admin/partners" className="text-sm font-semibold text-brand-600">View all</Link></div>
          <ul className="stagger divide-y divide-slate-100">
            {data.recentApplications.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div><p className="font-medium text-slate-900">{p.name}</p><p className="text-xs text-slate-500">{p.city}</p></div>
                <div className="flex items-center gap-2"><StatusBadge status={p.type} /><StatusBadge status={p.status} /></div>
              </li>
            ))}
            {!data.recentApplications.length && <li className="py-6 text-center text-sm text-slate-400">No applications yet.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
