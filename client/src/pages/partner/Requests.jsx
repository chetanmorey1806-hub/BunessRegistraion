import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Paperclip } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { useSite } from '../../context/SiteContext';
import { PageHeader, PageLoader, Empty, StatusBadge, Modal, Field, Spinner } from '../../components/ui';
import { WL_STATUSES, fmtDate, humanize } from '../../lib/utils';

export default function Requests() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const clientFilter = params.get('client') || '';
  const { data, loading } = useFetch('/partner/requests', { status, client_id: clientFilter }, []);
  const { data: clients } = useFetch('/partner/clients', null, []);
  const { services } = useSite();
  const [form, setForm] = useState({ client_id: '', service: '', details: '', priority: 'normal' });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const open = params.get('new') === '1';
  const setOpen = (v) => setParams(v ? { new: '1' } : {});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((f) => fd.append('documents', f));
    setBusy(true);
    try {
      const { data: r } = await api.post('/partner/requests', fd);
      toast.success(r.message);
      navigate(`/partner/requests/${r.id}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Service Orders" subtitle="Place service requests for your clients and track their status."
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><Plus className="h-4 w-4" /> New request</button>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {['', ...WL_STATUSES].map((s) => (
          <button key={s || 'all'} onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${status === s ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{s ? humanize(s) : 'All'}</button>
        ))}
        {clientFilter && <button onClick={() => setParams({})} className="text-xs font-semibold text-brand-600">Clear client filter ×</button>}
      </div>

      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Order #</th><th>Client</th><th>Service</th><th>Priority</th><th>Status</th><th>Docs</th><th>Updated</th></tr></thead>
          <tbody>{data.map((r) => (
            <tr key={r.id} className="cursor-pointer" onClick={() => navigate(`/partner/requests/${r.id}`)}>
              <td><Link to={`/partner/requests/${r.id}`} className="font-semibold text-brand-600">{r.order_no}</Link></td>
              <td><p>{r.client_name || '—'}</p><p className="text-xs text-slate-400">{r.business_name}</p></td>
              <td>{r.service}</td>
              <td><StatusBadge status={r.priority} /></td>
              <td><StatusBadge status={r.status} /></td>
              <td><span className="flex items-center gap-1 text-slate-500"><Paperclip className="h-3.5 w-3.5" />{r.documents}</span></td>
              <td className="whitespace-nowrap">{fmtDate(r.updated_at)}</td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No orders found" text="Your service requests will appear here." />}

      <Modal open={open} onClose={() => setOpen(false)} title="New service request" size="max-w-2xl">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Client">
            <select className="input" value={form.client_id} onChange={set('client_id')}>
              <option value="">— Select client —</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}{c.business_name ? ` (${c.business_name})` : ''}</option>)}
            </select>
            <Link to="/partner/clients" className="mt-1 inline-block text-xs font-semibold text-brand-600">+ Add a new client</Link>
          </Field>
          <Field label="Service" required>
            <select className="input" value={form.service} onChange={set('service')} required>
              <option value="">Select service</option>
              {services.map((s) => <option key={s.slug}>{s.title}</option>)}
              <option>Other</option>
            </select>
          </Field>
          <Field label="Priority">
            <select className="input" value={form.priority} onChange={set('priority')}><option value="normal">Normal</option><option value="urgent">Urgent</option></select>
          </Field>
          <Field label="Documents (optional)">
            <input type="file" multiple className="input py-2" onChange={(e) => setFiles(Array.from(e.target.files))} />
          </Field>
          <Field label="Requirement details" className="sm:col-span-2"><textarea className="input min-h-28" value={form.details} onChange={set('details')} placeholder="Proposed company names, directors, state, any special instructions…" /></Field>
          <button className="btn-primary sm:col-span-2" disabled={busy}>{busy && <Spinner />} Submit request</button>
        </form>
      </Modal>
    </>
  );
}
