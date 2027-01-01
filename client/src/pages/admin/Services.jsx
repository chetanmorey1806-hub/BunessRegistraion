import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, ExternalLink, Search } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { useSite } from '../../context/SiteContext';
import { PageHeader, PageLoader, Modal, Field, Spinner, Empty } from '../../components/ui';
import { ICONS, iconFor, inr } from '../../lib/utils';
import { CATEGORIES } from '../../lib/categories';

const EMPTY = { title: '', slug: '', category: CATEGORIES[0], icon: 'FileText', short_desc: '', description: '', features: '', documents: '', price_from: '', timeline: '', sort_order: 0, is_active: true };

export default function Services() {
  const { data, loading, reload } = useFetch('/admin/services', null, []);
  const { reload: reloadSite } = useSite();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [term, setTerm] = useState('');
  const [cat, setCat] = useState('');
  const rows = data.filter((s) => (!cat || s.category === cat) && (!term || `${s.title} ${s.slug}`.toLowerCase().includes(term.toLowerCase())));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const openForm = (s) => {
    setEditing(s || {});
    setForm(s ? { ...EMPTY, ...s, features: s.features.join('\n'), documents: s.documents.join('\n'), price_from: s.price_from ?? '', timeline: s.timeline || '', short_desc: s.short_desc || '', description: s.description || '' } : EMPTY);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = editing.id ? await api.put(`/admin/services/${editing.id}`, form) : await api.post('/admin/services', form);
      toast.success(res.data.message);
      setEditing(null);
      reload(); reloadSite();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const toggle = async (s) => {
    try { await api.put(`/admin/services/${s.id}`, { is_active: !s.is_active }); reload(); reloadSite(); } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (s) => {
    if (!confirm(`Delete service "${s.title}"? Consider hiding it instead.`)) return;
    try { await api.delete(`/admin/services/${s.id}`); toast.success('Service deleted.'); reload(); reloadSite(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="Services" subtitle="Manage the services shown on the website." actions={<button onClick={() => openForm()} className="btn-primary"><Plus className="h-4 w-4" /> Add service</button>} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="has-icon block flex-1"><Search className="field-icon" aria-hidden="true" /><input className="input" placeholder="Search services…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search services" /></label>
        <select className="input sm:w-80" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories ({data.length})</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c} ({data.filter((s) => s.category === c).length})</option>)}
        </select>
      </div>
      {loading ? <PageLoader /> : !rows.length ? <Empty title="No services match" text="Try another search or category." /> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Service</th><th>Category</th><th>Price from</th><th>Order</th><th>Visible</th><th /></tr></thead>
          <tbody>{rows.map((s) => {
            const Icon = iconFor(s.icon);
            return (
              <tr key={s.id}>
                <td><div className="flex items-center gap-3"><div className="rounded-lg bg-brand-50 p-2 text-brand-600"><Icon className="h-4 w-4" /></div><div><p className="font-medium text-slate-900">{s.title}</p><p className="text-xs text-slate-400">/services/{s.slug}</p></div></div></td>
                <td>{s.category}</td>
                <td>{s.price_from ? inr(s.price_from) : '—'}</td>
                <td>{s.sort_order}</td>
                <td>
                  <button onClick={() => toggle(s)} className={`relative h-6 w-11 rounded-full transition ${s.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} aria-label="Toggle visibility">
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${s.is_active ? 'left-5.5' : 'left-0.5'}`} />
                  </button>
                </td>
                <td className="whitespace-nowrap text-right">
                  <a href={`/services/${s.slug}`} target="_blank" rel="noreferrer" className="btn-ghost btn-sm" title="View"><ExternalLink className="h-4 w-4" /></a>
                  <button onClick={() => openForm(s)} className="btn-ghost btn-sm" title="Edit"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(s)} className="btn-ghost btn-sm text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            );
          })}</tbody>
        </table></div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit service' : 'Add service'} size="max-w-3xl">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" required><input className="input" value={form.title} onChange={set('title')} required /></Field>
          <Field label="URL slug"><input className="input" value={form.slug} onChange={set('slug')} placeholder="auto from title" /></Field>
          <Field label="Category">
            <select className="input" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <Field label="Icon">
            <select className="input" value={form.icon} onChange={set('icon')}>{Object.keys(ICONS).map((i) => <option key={i}>{i}</option>)}</select>
          </Field>
          <Field label="Starting price (₹)"><input className="input" type="number" min="0" value={form.price_from} onChange={set('price_from')} /></Field>
          <Field label="Timeline"><input className="input" value={form.timeline} onChange={set('timeline')} placeholder="e.g. 7–10 working days" /></Field>
          <Field label="Short description" className="sm:col-span-2"><input className="input" maxLength={255} value={form.short_desc} onChange={set('short_desc')} /></Field>
          <Field label="Full description" className="sm:col-span-2"><textarea className="input min-h-28" value={form.description} onChange={set('description')} /></Field>
          <Field label="What's included (one per line)"><textarea className="input min-h-32" value={form.features} onChange={set('features')} /></Field>
          <Field label="Documents required (one per line)"><textarea className="input min-h-32" value={form.documents} onChange={set('documents')} /></Field>
          <Field label="Display order"><input className="input" type="number" value={form.sort_order} onChange={set('sort_order')} /></Field>
          <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={!!form.is_active} onChange={set('is_active')} /> Visible on website</label>
          <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save service</button></div>
        </form>
      </Modal>
    </>
  );
}
