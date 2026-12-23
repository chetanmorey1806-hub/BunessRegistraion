import { Link } from 'react-router-dom';
import { Inbox, UsersRound, UserPlus, ClipboardList, Wallet, LifeBuoy, Hourglass, CheckCircle2 } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, StatCard, StatusBadge } from '../../components/ui';
import { inr, fmtDate } from '../../lib/utils';

function TrendChart({ months }) {
  const series = [
    { key: 'enquiries', label: 'Enquiries', color: 'bg-brand-500' },
    { key: 'leads', label: 'Referral leads', color: 'bg-emerald-500' },
    { key: 'requests', label: 'WL orders', color: 'bg-accent-500' },
  ];
  const max = Math.max(1, ...months.flatMap((m) => series.map((s) => Number(m[s.key]))));
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 text-xs">
        {series.map((s) => <span key={s.key} className="flex items-center gap-1.5 text-slate-600"><span className={`h-2.5 w-2.5 rounded-sm ${s.color}`} />{s.label}</span>)}
      </div>
      <div className="flex h-56 items-end gap-3 border-b border-slate-200 sm:gap-6">
        {months.map((m) => (
          <div key={m.month} className="flex h-full flex-1 flex-col justify-end">
            <div className="flex h-full items-end justify-center gap-1">
              {series.map((s) => (
                <div key={s.key} title={`${s.label}: ${m[s.key]}`} className={`w-full max-w-4 rounded-t ${s.color}`} style={{ height: `${(Number(m[s.key]) / max) * 100}%`, minHeight: Number(m[s.key]) ? 4 : 0 }} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 sm:gap-6">{months.map((m) => <span key={m.month} className="flex-1 text-center text-[11px] text-slate-500">{m.month}</span>)}</div>
    </div>
  );
}

export default function Dashboard() {
  const { data, loading } = useFetch('/admin/dashboard');
  if (loading || !data) return <PageLoader />;
  const c = data.counts;

  return (
    <>
      <PageHeader title="Dashboard overview" subtitle="A snapshot of enquiries, partners, leads and orders." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/admin/enquiries"><StatCard icon={Inbox} label="Website enquiries" value={c.enquiries} hint={`${c.new_enquiries} new`} /></Link>
        <Link to="/admin/partners"><StatCard icon={UsersRound} label="Active partners" value={c.active_partners} hint={`${c.pending_applications} applications pending`} tone="violet" /></Link>
        <Link to="/admin/leads"><StatCard icon={UserPlus} label="Referral leads" value={c.leads} hint={`${c.converted_leads} converted`} tone="green" /></Link>
        <Link to="/admin/requests"><StatCard icon={ClipboardList} label="White-label orders" value={c.wl_requests} hint={`${c.open_wl_requests} open`} tone="amber" /></Link>
        <StatCard icon={Hourglass} label="Commission due" value={inr(c.commission_due)} tone="red" />
        <StatCard icon={Wallet} label="Commission paid" value={inr(c.commission_paid)} tone="green" />
        <Link to="/admin/partner-enquiries"><StatCard icon={LifeBuoy} label="Open partner enquiries" value={c.open_partner_enquiries} tone="cyan" /></Link>
        <StatCard icon={CheckCircle2} label="Lead conversion" value={c.leads ? `${Math.round((c.converted_leads / c.leads) * 100)}%` : '—'} tone="brand" />
      </div>

      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-bold">Last 6 months</h2>
        <TrendChart months={data.months} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Latest enquiries</h2><Link to="/admin/enquiries" className="text-sm font-semibold text-brand-600">View all</Link></div>
          <ul className="divide-y divide-slate-100">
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
          <ul className="divide-y divide-slate-100">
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
