import { Link } from 'react-router-dom';
import { Wallet, CheckCircle2, Hourglass } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatusBadge, StatCard } from '../../components/ui';
import { inr, fmtDate, downloadCSV } from '../../lib/utils';

export default function Commissions() {
  const { data, loading } = useFetch('/partner/leads', { commission: 1 }, []);
  if (loading) return <PageLoader />;

  const total = (fn) => data.filter(fn).reduce((a, l) => a + Number(l.commission_amount || 0), 0);
  const exportCsv = () => downloadCSV('commissions.csv', data, [
    { label: 'Client', key: 'client_name' }, { label: 'Service', key: 'service' }, { label: 'Deal value', key: 'deal_value' },
    { label: 'Commission', key: 'commission_amount' }, { label: 'Status', key: 'commission_status' }, { label: 'Paid on', key: 'paid_on' }, { label: 'Payment ref', key: 'payment_ref' },
  ]);

  return (
    <>
      <PageHeader title="Commissions" subtitle="Commission earned on converted referrals."
        actions={data.length > 0 && <button onClick={exportCsv} className="btn-outline">Export CSV</button>} />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label="Total earned" value={inr(total(() => true))} />
        <StatCard icon={Hourglass} label="Pending / approved" value={inr(total((l) => l.commission_status !== 'paid'))} tone="amber" />
        <StatCard icon={CheckCircle2} label="Paid" value={inr(total((l) => l.commission_status === 'paid'))} tone="green" />
      </div>
      {data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Client</th><th>Service</th><th>Deal value</th><th>Commission</th><th>Status</th><th>Paid on</th><th>Reference</th></tr></thead>
          <tbody>{data.map((l) => (
            <tr key={l.id}>
              <td className="font-medium">{l.client_name}</td><td>{l.service}</td><td>{inr(l.deal_value)}</td>
              <td className="font-semibold">{inr(l.commission_amount)}</td><td><StatusBadge status={l.commission_status} /></td>
              <td>{fmtDate(l.paid_on)}</td><td className="text-xs">{l.payment_ref || '—'}</td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No commissions yet" text="Commission appears here once a referred lead is converted." action={<Link to="/partner/leads?new=1" className="btn-primary">Submit a lead</Link>} />}
    </>
  );
}
