import { useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Trash2 } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatusBadge, Modal, Field, Spinner } from '../../components/ui';
import Filters from '../../components/Filters';
import WhatsAppSend from '../../components/WhatsAppSend';
import { LEAD_STATUSES, COMMISSION_STATUSES, fmtDate, inr, humanize, downloadCSV } from '../../lib/utils';
import { HistoryButton } from '../../components/FollowUps';

function LeadEditor({ lead, onClose, onSaved }) {
  const [form, setForm] = useState({
    status: lead.status, deal_value: lead.deal_value || '', commission_amount: lead.commission_amount || '',
    commission_status: lead.commission_status, paid_on: lead.paid_on || '', payment_ref: lead.payment_ref || '', admin_notes: lead.admin_notes || '',
  });
  const [auto, setAuto] = useState(true);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const computed = Math.round(Number(form.deal_value || 0) * Number(lead.commission_rate)) / 100;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form };
    if (auto) delete payload.commission_amount; // server calculates from deal value × partner rate
    try { await api.patch(`/admin/leads/${lead.id}`, payload); toast.success('Lead updated.'); onSaved(); onClose(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={`Lead: ${lead.client_name}`} size="max-w-2xl">
      <div className="mb-5 grid gap-2 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <p><span className="text-slate-500">Partner:</span> <b>{lead.partner_name}</b> ({lead.commission_rate}%)</p>
        <p><span className="text-slate-500">Service:</span> <b>{lead.service}</b></p>
        <p><span className="text-slate-500">Phone:</span> <a className="font-semibold text-brand-600" href={`tel:${lead.client_phone}`}>{lead.client_phone}</a></p>
        <p><span className="text-slate-500">Email:</span> {lead.client_email || '—'}</p>
        {lead.notes && <p className="sm:col-span-2"><span className="text-slate-500">Partner notes:</span> {lead.notes}</p>}
      </div>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field label="Lead status">
          <select className="input" value={form.status} onChange={set('status')}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</select>
        </Field>
        <Field label="Deal value (professional fee ₹)"><input className="input" type="number" min="0" value={form.deal_value} onChange={set('deal_value')} /></Field>
        <Field label="Commission amount (₹)">
          <input className="input disabled:bg-slate-50" type="number" min="0" step="0.01" value={auto ? computed : form.commission_amount} onChange={set('commission_amount')} disabled={auto} />
          <label className="mt-1.5 flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-brand-600" /> Auto-calculate at {lead.commission_rate}%</label>
        </Field>
        <Field label="Commission status">
          <select className="input" value={form.commission_status} onChange={set('commission_status')}>{COMMISSION_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</select>
        </Field>
        {form.commission_status === 'paid' && <>
          <Field label="Paid on"><input className="input" type="date" value={form.paid_on} onChange={set('paid_on')} /></Field>
          <Field label="Payment reference / UTR"><input className="input" value={form.payment_ref} onChange={set('payment_ref')} /></Field>
        </>}
        <Field label="Internal notes" className="sm:col-span-2"><textarea className="input min-h-20" value={form.admin_notes} onChange={set('admin_notes')} /></Field>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save</button></div>
      </form>
    </Modal>
  );
}

export default function Leads() {
  const [filters, setFilters] = useState({ status: '', commission_status: '', search: '' });
  const { data, loading, reload } = useFetch('/admin/leads', filters, []);
  const [editing, setEditing] = useState(null);

  const remove = async (l) => {
    if (!confirm(`Delete lead "${l.client_name}"?`)) return;
    try { await api.delete(`/admin/leads/${l.id}`); toast.success('Lead deleted.'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  const exportCsv = () => downloadCSV('referral-leads.csv', data, [
    { label: 'Client', key: 'client_name' }, { label: 'Phone', key: 'client_phone' }, { label: 'Email', key: 'client_email' }, { label: 'Service', key: 'service' },
    { label: 'Partner', key: 'partner_name' }, { label: 'Status', key: 'status' }, { label: 'Deal value', key: 'deal_value' }, { label: 'Commission', key: 'commission_amount' },
    { label: 'Commission status', key: 'commission_status' }, { label: 'Submitted', key: 'created_at' },
  ]);

  return (
    <>
      <PageHeader title="Referral Leads" subtitle="Leads submitted by referral partners — update status, deal value and commission." />
      <Filters
        onSearch={(search) => setFilters((f) => ({ ...f, search }))}
        selects={[
          { label: 'Status', value: filters.status, options: LEAD_STATUSES, onChange: (status) => setFilters({ ...filters, status }) },
          { label: 'Commission', value: filters.commission_status, options: COMMISSION_STATUSES, onChange: (commission_status) => setFilters({ ...filters, commission_status }) },
        ]}
        right={data.length > 0 && <button onClick={exportCsv} className="btn-outline">Export CSV</button>}
      />
      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Client</th><th>Service</th><th>Partner</th><th>Status</th><th>Deal</th><th>Commission</th><th>Date</th><th /></tr></thead>
          <tbody>{data.map((l) => (
            <tr key={l.id}>
              <td><p className="font-medium text-slate-900">{l.client_name}</p><p className="text-xs text-slate-400">{l.client_phone}</p></td>
              <td>{l.service}</td>
              <td>{l.partner_name}</td>
              <td><StatusBadge status={l.status} /></td>
              <td>{Number(l.deal_value) ? inr(l.deal_value) : '—'}</td>
              <td>{Number(l.commission_amount) ? <><p className="font-semibold">{inr(l.commission_amount)}</p><StatusBadge status={l.commission_status} /></> : <StatusBadge status={l.commission_status} />}</td>
              <td className="whitespace-nowrap">{fmtDate(l.created_at)}</td>
              <td className="whitespace-nowrap text-right">
                <WhatsAppSend to={l.partner_phone} name={l.partner_name} partyType="lead" partyId={l.id} refNo={`Lead #${l.id}`}
                  purpose={l.commission_status === 'paid' ? 'commission_paid' : 'lead_update'}
                  vars={{ customer: l.client_name, service: l.service, status: humanize(l.status), amount: Number(l.commission_amount) ? inr(l.commission_amount) : 'will be shared on conversion', ref_no: l.payment_ref }} />
                <HistoryButton type="lead" id={l.id} label={`${l.client_name} · ${l.service}`} />
                <button onClick={() => setEditing(l)} className="btn-ghost btn-sm" title="Manage"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(l)} className="btn-ghost btn-sm text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No leads found" />}
      {editing && <LeadEditor lead={editing} onClose={() => setEditing(null)} onSaved={reload} />}
    </>
  );
}
