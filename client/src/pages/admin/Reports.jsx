import { useState } from 'react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, BarList, StatusBadge } from '../../components/ui';
import { inr, downloadCSV } from '../../lib/utils';

// Local-date YYYY-MM-DD (toISOString would shift the date for IST users).
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function Reports() {
  const today = new Date();
  const [range, setRange] = useState({ from: iso(new Date(today.getFullYear(), today.getMonth() - 2, 1)), to: iso(today) });
  const { data, loading } = useFetch('/admin/reports', range);

  const exportPartners = () => downloadCSV(`partner-performance_${range.from}_${range.to}.csv`, data.partnerPerformance, [
    { label: 'Partner', key: 'name' }, { label: 'Type', key: 'type' }, { label: 'City', key: 'city' }, { label: 'Leads', key: 'leads' }, { label: 'Converted', key: 'converted' },
    { label: 'Business value', key: 'business_value' }, { label: 'Commission paid', key: 'commission_paid' }, { label: 'Commission due', key: 'commission_due' }, { label: 'WL orders', key: 'wl_requests' },
  ]);

  const presets = [
    ['This month', new Date(today.getFullYear(), today.getMonth(), 1)],
    ['Last 3 months', new Date(today.getFullYear(), today.getMonth() - 2, 1)],
    ['This year', new Date(today.getFullYear(), 0, 1)],
  ];

  return (
    <>
      <PageHeader title="Reports" subtitle="Performance across enquiries, partners, leads and orders." />
      <div className="card mb-6 flex flex-wrap items-end gap-3 p-4">
        <label className="text-sm"><span className="label">From</span><input type="date" className="input" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></label>
        <label className="text-sm"><span className="label">To</span><input type="date" className="input" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></label>
        <div className="flex flex-wrap gap-2">
          {presets.map(([label, from]) => <button key={label} className="btn-outline btn-sm" onClick={() => setRange({ from: iso(from), to: iso(today) })}>{label}</button>)}
        </div>
      </div>

      {loading || !data ? <PageLoader /> : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div className="card p-6"><h2 className="mb-4 font-bold">Enquiries by status</h2><BarList data={data.enquiriesByStatus} /></div>
            <div className="card p-6"><h2 className="mb-4 font-bold">Enquiries by service</h2><BarList data={data.enquiriesByService} color="bg-violet-500" /></div>
            <div className="card p-6"><h2 className="mb-4 font-bold">Referral leads by status</h2><BarList data={data.leadsByStatus} color="bg-emerald-500" /></div>
            <div className="card p-6"><h2 className="mb-4 font-bold">White-label orders by status</h2><BarList data={data.requestsByStatus} color="bg-accent-500" /></div>
            <div className="card p-6 xl:col-span-2"><h2 className="mb-4 font-bold">White-label orders by service</h2><BarList data={data.requestsByService} color="bg-cyan-500" /></div>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Partner performance</h2>{data.partnerPerformance.length > 0 && <button onClick={exportPartners} className="btn-outline btn-sm">Export CSV</button>}</div>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Partner</th><th>Type</th><th>Leads</th><th>Converted</th><th>Business value</th><th>Commission paid</th><th>Commission due</th><th>WL orders</th></tr></thead>
              <tbody>
                {data.partnerPerformance.map((p) => (
                  <tr key={p.id}><td><p className="font-medium text-slate-900">{p.name}</p><p className="text-xs text-slate-400">{p.city}</p></td><td><StatusBadge status={p.type} /></td>
                    <td>{p.leads}</td><td>{p.converted}</td><td>{inr(p.business_value)}</td><td>{inr(p.commission_paid)}</td><td>{inr(p.commission_due)}</td><td>{p.wl_requests}</td></tr>
                ))}
                {!data.partnerPerformance.length && <tr><td colSpan={8} className="py-8 text-center text-slate-400">No active partners.</td></tr>}
              </tbody>
            </table></div>
          </div>
        </>
      )}
    </>
  );
}
