import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, Modal, Field, Spinner } from '../../components/ui';
import { fmtDate } from '../../lib/utils';

const EMPTY = { name: '', business_name: '', email: '', phone: '', pan_number: '', address: '' };

export default function Clients() {
  const { data, loading, reload } = useFetch('/partner/clients', null, []);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id} = edit
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const openForm = (c) => { setEditing(c || {}); setForm(c ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, c[k] || ''])) } : EMPTY); };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = editing.id ? await api.put(`/partner/clients/${editing.id}`, form) : await api.post('/partner/clients', form);
      toast.success(res.data.message);
      setEditing(null);
      reload();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c) => {
    if (!confirm(`Remove client "${c.name}"? Their orders will be kept.`)) return;
    try { await api.delete(`/partner/clients/${c.id}`); toast.success('Client removed.'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="My Clients" subtitle="Client records you manage under your brand."
        actions={<button onClick={() => openForm()} className="btn-primary"><Plus className="h-4 w-4" /> Add client</button>} />
      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Client</th><th>Contact</th><th>PAN</th><th>Orders</th><th>Added</th><th /></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id}>
              <td><p className="font-medium text-slate-900">{c.name}</p><p className="text-xs text-slate-400">{c.business_name}</p></td>
              <td><p>{c.phone || '—'}</p><p className="text-xs text-slate-400">{c.email}</p></td>
              <td className="uppercase">{c.pan_number || '—'}</td>
              <td><Link to={`/partner/requests?client=${c.id}`} className="font-semibold text-brand-600">{c.requests}</Link></td>
              <td>{fmtDate(c.created_at)}</td>
              <td className="whitespace-nowrap text-right">
                <button onClick={() => openForm(c)} className="btn-ghost btn-sm" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(c)} className="btn-ghost btn-sm text-red-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No clients yet" text="Add your clients to place service requests on their behalf." action={<button onClick={() => openForm()} className="btn-primary">Add client</button>} />}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit client' : 'Add client'}>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="Client name" required><input className="input" value={form.name} onChange={set('name')} required /></Field>
          <Field label="Business name"><input className="input" value={form.business_name} onChange={set('business_name')} /></Field>
          <Field label="Phone"><input className="input" value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Email"><input className="input" type="email" value={form.email} onChange={set('email')} /></Field>
          <Field label="PAN"><input className="input uppercase" maxLength={10} value={form.pan_number} onChange={set('pan_number')} /></Field>
          <Field label="Address"><input className="input" value={form.address} onChange={set('address')} /></Field>
          <button className="btn-primary sm:col-span-2" disabled={busy}>{busy && <Spinner />} Save client</button>
        </form>
      </Modal>
    </>
  );
}
