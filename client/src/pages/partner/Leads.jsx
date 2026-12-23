import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { useSite } from '../../context/SiteContext';
import { PageHeader, PageLoader, Empty, StatusBadge, Modal, Field, Spinner } from '../../components/ui';
import { LEAD_STATUSES, fmtDate, humanize, inr } from '../../lib/utils';

const EMPTY = { client_name: '', client_phone: '', client_email: '', client_city: '', service: '', notes: '' };

export default function Leads() {
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState('');
  const { data, loading, reload } = useFetch('/partner/leads', { status }, []);
  const { services } = useSite();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const open = params.get('new') === '1';
  const setOpen = (v) => setParams(v ? { new: '1' } : {});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data: r } = await api.post('/partner/leads', form);
      toast.success(r.message);
      setForm(EMPTY);
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="My Referral Leads" subtitle="Submit new client referrals and track their progress."
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><Plus className="h-4 w-4" /> Submit lead</button>} />

      <div className="mb-4 flex flex-wrap gap-2">
        {['', ...LEAD_STATUSES].map((s) => (
          <button key={s || 'all'} onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${status === s ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{s ? humanize(s) : 'All'}</button>
        ))}
      </div>

      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Client</th><th>Contact</th><th>Service</th><th>Status</th><th>Commission</th><th>Submitted</th></tr></thead>
          <tbody>{data.map((l) => (
            <tr key={l.id}>
              <td><p className="font-medium text-slate-900">{l.client_name}</p><p className="text-xs text-slate-400">{l.client_city}</p></td>
              <td><p>{l.client_phone}</p><p className="text-xs text-slate-400">{l.client_email}</p></td>
              <td>{l.service}</td>
              <td><StatusBadge status={l.status} /></td>
              <td>{l.commission_status === 'not_eligible' ? <span className="text-slate-400">—</span> : <><p className="font-semibold">{inr(l.commission_amount)}</p><StatusBadge status={l.commission_status} /></>}</td>
              <td className="whitespace-nowrap">{fmtDate(l.created_at)}</td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No leads found" text="Referred clients will appear here." />}

      <Modal open={open} onClose={() => setOpen(false)} title="Submit a referral lead">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Client name" required><input className="input" value={form.client_name} onChange={set('client_name')} required /></Field>
          <Field label="Client phone" required><input className="input" type="tel" value={form.client_phone} onChange={set('client_phone')} required /></Field>
          <Field label="Client email"><input className="input" type="email" value={form.client_email} onChange={set('client_email')} /></Field>
          <Field label="City"><input className="input" value={form.client_city} onChange={set('client_city')} /></Field>
          <Field label="Service required" required className="sm:col-span-2">
            <select className="input" value={form.service} onChange={set('service')} required>
              <option value="">Select service</option>
              {services.map((s) => <option key={s.slug}>{s.title}</option>)}
              <option>Other</option>
            </select>
          </Field>
          <Field label="Notes for our team" className="sm:col-span-2"><textarea className="input min-h-20" value={form.notes} onChange={set('notes')} placeholder="Best time to call, client's requirement…" /></Field>
          <button className="btn-primary sm:col-span-2" disabled={busy}>{busy && <Spinner />} Submit lead</button>
        </form>
      </Modal>
    </>
  );
}
