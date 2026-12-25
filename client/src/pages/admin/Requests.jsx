import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Paperclip } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatusBadge } from '../../components/ui';
import Filters from '../../components/Filters';
import WhatsAppSend from '../../components/WhatsAppSend';
import { WL_STATUSES, fmtDate, downloadCSV } from '../../lib/utils';

export default function Requests() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ status: '', search: '' });
  const { data, loading } = useFetch('/admin/requests', filters, []);

  const exportCsv = () => downloadCSV('white-label-orders.csv', data, [
    { label: 'Order', key: 'order_no' }, { label: 'Service', key: 'service' }, { label: 'Partner', key: 'partner_name' }, { label: 'Client', key: 'client_name' },
    { label: 'Priority', key: 'priority' }, { label: 'Status', key: 'status' }, { label: 'Created', key: 'created_at' }, { label: 'Updated', key: 'updated_at' },
  ]);

  return (
    <>
      <PageHeader title="White-Label Orders" subtitle="Service requests placed by white-label partners." />
      <Filters
        onSearch={(search) => setFilters((f) => ({ ...f, search }))}
        selects={[{ label: 'Status', value: filters.status, options: WL_STATUSES, onChange: (status) => setFilters({ ...filters, status }) }]}
        right={data.length > 0 && <button onClick={exportCsv} className="btn-outline">Export CSV</button>}
      />
      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Order #</th><th>Service</th><th>Partner</th><th>Client</th><th>Priority</th><th>Status</th><th>Docs</th><th>Created</th><th /></tr></thead>
          <tbody>{data.map((r) => (
            <tr key={r.id} className="cursor-pointer" onClick={() => navigate(`/admin/requests/${r.id}`)}>
              <td><Link to={`/admin/requests/${r.id}`} className="font-semibold text-brand-600">{r.order_no}</Link></td>
              <td>{r.service}</td>
              <td><p>{r.partner_name}</p><p className="text-xs text-slate-400">{r.partner_company}</p></td>
              <td>{r.client_name || '—'}</td>
              <td><StatusBadge status={r.priority} /></td>
              <td><StatusBadge status={r.status} /></td>
              <td><span className="flex items-center gap-1 text-slate-500"><Paperclip className="h-3.5 w-3.5" />{r.documents}</span></td>
              <td className="whitespace-nowrap">{fmtDate(r.created_at)}</td>
              <td className="text-right" onClick={(e) => e.stopPropagation()}>
                <WhatsAppSend to={r.partner_phone} name={r.partner_name} partyType="wl_order" partyId={r.id} refNo={r.order_no}
                  purpose={r.status === 'documents_pending' ? 'documents_pending' : 'order_update'}
                  vars={{ order_no: r.order_no, customer: r.client_name || 'your client', service: r.service, status: String(r.status).replace(/_/g, ' ') }} />
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No orders found" />}
    </>
  );
}
