import { useState } from 'react';
import toast from 'react-hot-toast';
import { Check, X, Eye } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatusBadge, Modal, Field, Spinner } from '../../components/ui';
import Filters from '../../components/Filters';
import WhatsAppSend from '../../components/WhatsAppSend';
import { PARTNER_STATUSES, fmtDate, fmtDateTime, inr, downloadCSV } from '../../lib/utils';
import { HistoryButton } from '../../components/FollowUps';

function PartnerDrawer({ id, onClose, onSaved }) {
  const { data: p, loading } = useFetch(`/admin/partners/${id}`);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  if (p && !form) setForm({ status: p.status, commission_rate: p.commission_rate, admin_notes: p.admin_notes || '' });

  const save = async () => {
    setBusy(true);
    try { await api.patch(`/admin/partners/${id}`, form); toast.success('Partner updated.'); onSaved(); onClose(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const row = (label, value) => value ? <div><dt className="text-xs text-slate-500">{label}</dt><dd className="text-sm font-medium text-slate-900">{value}</dd></div> : null;

  return (
    <Modal open onClose={onClose} title="Partner details" size="max-w-3xl">
      {loading || !p || !form ? <PageLoader /> : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2"><h3 className="text-xl font-bold">{p.name}</h3><StatusBadge status={p.type} /><StatusBadge status={p.status} /></div>
          <dl className="grid gap-4 sm:grid-cols-3">
            {row('Email', p.email)}{row('Phone', p.phone)}{row('Firm / company', p.company)}{row('Profession', p.profession)}
            {row('City / State', [p.city, p.state].filter(Boolean).join(', '))}{row('Experience', p.experience_years != null && `${p.experience_years} years`)}
            {row('PAN', p.pan_number)}{row('GSTIN', p.gst_number)}{row('Applied on', fmtDateTime(p.created_at))}
            {row('Bank', p.bank_name)}{row('Account no.', p.account_number)}{row('IFSC', p.ifsc)}{row('UPI', p.upi_id)}
          </dl>
          {p.address && <p className="text-sm text-slate-600"><b>Address:</b> {p.address}</p>}
          {p.message && <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600"><b>About:</b> {p.message}</div>}
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-brand-50 p-4 text-sm sm:grid-cols-4">
            {p.type === 'referral' ? (
              <><div><p className="text-slate-500">Leads</p><b>{p.stats.leads}</b></div><div><p className="text-slate-500">Converted</p><b>{p.stats.converted}</b></div>
                <div><p className="text-slate-500">Commission due</p><b>{inr(p.stats.commission_due)}</b></div><div><p className="text-slate-500">Paid</p><b>{inr(p.stats.commission_paid)}</b></div></>
            ) : (
              <><div><p className="text-slate-500">Orders</p><b>{p.stats.requests}</b></div><div><p className="text-slate-500">Clients</p><b>{p.stats.clients}</b></div></>
            )}
          </div>
          <div className="grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {PARTNER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
            </Field>
            {p.type === 'referral' && <Field label="Commission rate (%)"><input className="input" type="number" step="0.5" min="0" max="100" value={form.commission_rate} onChange={(e) => setForm({ ...form, commission_rate: e.target.value })} /></Field>}
            <Field label="Internal notes" className="sm:col-span-2"><textarea className="input min-h-20" value={form.admin_notes} onChange={(e) => setForm({ ...form, admin_notes: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-2"><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={save} disabled={busy}>{busy && <Spinner />} Save</button></div>
        </div>
      )}
    </Modal>
  );
}

export default function Partners() {
  const [filters, setFilters] = useState({ type: '', status: '', search: '' });
  const { data, loading, reload } = useFetch('/admin/partners', filters, []);
  const [viewId, setViewId] = useState(null);

  const quick = async (p, status) => {
    try { await api.patch(`/admin/partners/${p.id}`, { status }); toast.success(`${p.name} ${status}.`); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  const exportCsv = () => downloadCSV('partners.csv', data, [
    { label: 'Name', key: 'name' }, { label: 'Type', key: 'type' }, { label: 'Email', key: 'email' }, { label: 'Phone', key: 'phone' },
    { label: 'Company', key: 'company' }, { label: 'City', key: 'city' }, { label: 'Status', key: 'status' }, { label: 'Commission %', key: 'commission_rate' }, { label: 'Applied', key: 'created_at' },
  ]);

  return (
    <>
      <PageHeader title="Partner Applications" subtitle="Review, approve and manage referral & white-label partners." />
      <Filters
        onSearch={(search) => setFilters((f) => ({ ...f, search }))}
        selects={[
          { label: 'Type', value: filters.type, options: ['coworking', 'referral', 'whitelabel'], onChange: (type) => setFilters({ ...filters, type }) },
          { label: 'Status', value: filters.status, options: PARTNER_STATUSES, onChange: (status) => setFilters({ ...filters, status }) },
        ]}
        right={data.length > 0 && <button onClick={exportCsv} className="btn-outline">Export CSV</button>}
      />
      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Partner</th><th>Type</th><th>Contact</th><th>City</th><th>Activity</th><th>Status</th><th>Applied</th><th /></tr></thead>
          <tbody>{data.map((p) => (
            <tr key={p.id}>
              <td><p className="font-medium text-slate-900">{p.name}</p><p className="text-xs text-slate-400">{p.company}</p></td>
              <td><StatusBadge status={p.program || p.type} /></td>
              <td><p>{p.phone}</p><p className="text-xs text-slate-400">{p.email}</p></td>
              <td>{p.city}</td>
              <td className="text-xs">{p.type === 'referral' ? `${p.leads} leads · ${p.commission_rate}%` : `${p.requests} orders`}</td>
              <td><StatusBadge status={p.status} /></td>
              <td className="whitespace-nowrap">{fmtDate(p.created_at)}</td>
              <td className="whitespace-nowrap text-right">
                {p.status === 'pending' && <>
                  <button onClick={() => quick(p, 'approved')} className="btn-ghost btn-sm text-emerald-600" title="Approve"><Check className="h-4 w-4" /></button>
                  <button onClick={() => quick(p, 'rejected')} className="btn-ghost btn-sm text-red-600" title="Reject"><X className="h-4 w-4" /></button>
                </>}
                <WhatsAppSend to={p.phone} name={p.name} partyType="partner" partyId={p.id} refNo={`Partner #${p.id}`}
                  purpose={p.status === 'approved' ? 'partner_approved' : 'partner_update'}
                  vars={{ partner_type: p.program === 'coworking' ? 'Co-Working Space' : p.type === 'referral' ? 'Referral' : 'White-Label', status: String(p.status).replace(/_/g, ' ') }} />
                <HistoryButton type="partner" id={p.id} label={p.name} />
                <button onClick={() => setViewId(p.id)} className="btn-ghost btn-sm" title="View"><Eye className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No partners found" text="Partner applications from the website will appear here." />}
      {viewId && <PartnerDrawer id={viewId} onClose={() => setViewId(null)} onSaved={reload} />}
    </>
  );
}
