import { Link } from 'react-router-dom';
import { UserPlus, CheckCircle2, Clock, Wallet, IndianRupee, ClipboardList, Users, Loader, Plus } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { useAuth } from '../../context/AuthContext';
import { PageLoader, StatCard, StatusBadge, Empty, PageHeader } from '../../components/ui';
import { inr, fmtDate } from '../../lib/utils';

export default function PartnerDashboard() {
  const { user } = useAuth();
  const { data, loading } = useFetch('/partner/stats');
  if (loading || !data) return <PageLoader />;

  const s = data.byStatus || {};
  const sum = (...keys) => keys.reduce((a, k) => a + (s[k] || 0), 0);

  if (data.type === 'referral') {
    return (
      <>
        <PageHeader title={`Welcome back, ${user.name.split(' ')[0]} 👋`} subtitle={`Your commission rate: ${data.commission_rate}% of professional fee`}
          actions={<Link to="/partner/leads?new=1" className="btn-primary"><Plus className="h-4 w-4" /> Submit new lead</Link>} />
        <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard icon={UserPlus} label="Total leads" value={sum('submitted', 'contacted', 'in_progress', 'converted', 'rejected')} />
          <StatCard icon={Clock} label="In pipeline" value={sum('submitted', 'contacted', 'in_progress')} tone="violet" />
          <StatCard icon={CheckCircle2} label="Converted" value={s.converted || 0} tone="green" />
          <StatCard icon={Wallet} label="Commission due" value={inr(data.commission.pending)} hint={`Paid so far: ${inr(data.commission.paid)}`} tone="amber" />
        </div>
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Recent leads</h2><Link to="/partner/leads" className="text-sm font-semibold text-brand-600">View all</Link></div>
          {data.recent.length ? (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Client</th><th>Service</th><th>Status</th><th>Submitted</th></tr></thead>
              <tbody>{data.recent.map((r) => <tr key={r.id}><td className="font-medium">{r.client_name}</td><td>{r.service}</td><td><StatusBadge status={r.status} /></td><td>{fmtDate(r.created_at)}</td></tr>)}</tbody>
            </table></div>
          ) : <Empty title="No leads yet" text="Submit your first referral and start earning commission." action={<Link to="/partner/leads?new=1" className="btn-primary">Submit lead</Link>} />}
        </div>
        <div className="gold-line mt-8 overflow-hidden rounded-2xl bg-navy p-6 text-white">
          <IndianRupee className="mb-2 h-6 w-6 text-accent-400" />
          <h3 className="font-bold text-white">Total commission earned: {inr(data.commission.total)}</h3>
          <p className="mt-1 text-sm text-brand-200">Make sure your bank / UPI details are updated in your profile to receive payouts.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(' ')[0]} 👋`} subtitle="Manage your clients and track service orders"
        actions={<Link to="/partner/requests?new=1" className="btn-primary"><Plus className="h-4 w-4" /> New service request</Link>} />
      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={ClipboardList} label="Total orders" value={Object.values(s).reduce((a, b) => a + b, 0)} />
        <StatCard icon={Loader} label="In progress" value={sum('received', 'documents_pending', 'in_progress', 'submitted_to_govt')} tone="violet" />
        <StatCard icon={CheckCircle2} label="Completed" value={s.completed || 0} tone="green" />
        <StatCard icon={Users} label="Clients" value={data.clients} tone="amber" />
      </div>
      {s.documents_pending > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <b>{s.documents_pending}</b> order(s) are waiting for documents. Open the order and upload them to avoid delays.
        </div>
      )}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Recent orders</h2><Link to="/partner/requests" className="text-sm font-semibold text-brand-600">View all</Link></div>
        {data.recent.length ? (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Order</th><th>Client</th><th>Service</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>{data.recent.map((r) => (
              <tr key={r.id}><td><Link to={`/partner/requests/${r.id}`} className="font-semibold text-brand-600">{r.order_no}</Link></td><td>{r.client_name || '—'}</td><td>{r.service}</td><td><StatusBadge status={r.status} /></td><td>{fmtDate(r.created_at)}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <Empty title="No orders yet" text="Add a client and place your first service request." action={<Link to="/partner/requests?new=1" className="btn-primary">New request</Link>} />}
      </div>
    </>
  );
}
