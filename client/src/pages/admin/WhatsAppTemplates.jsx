import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, MessageSquareText, CheckCheck } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, Modal, Field, Spinner } from '../../components/ui';
import { PURPOSES, PURPOSE_LABELS, PURPOSE_COLORS, PLACEHOLDERS, fillTemplate } from '../../lib/whatsapp';

const SAMPLE = {
  name: 'Ramesh Kulkarni', service: 'GST Registration', status: 'In progress', customer: 'Sunita Shah', order_no: 'RN-WL-00012',
  amount: '₹1,200', ref_no: 'UTR123456', partner_type: 'Referral', subject: 'Document query', reply: 'We have received your documents.',
  admin_name: 'RegisterNow Admin', company_phone: '+91 98765 43210', login_link: `${window.location.origin}/partner/login`,
};

function TemplateForm({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial || { name: '', purpose: 'general', body: 'Hello {{name}},\n\n\n\nRegards,\n{{admin_name}}\n*RegisterNow*', is_active: 1 });
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? (e.target.checked ? 1 : 0) : e.target.value });

  // Put {{blank}} where the cursor is.
  const insert = (key) => {
    const el = box.current; const tag = `{{${key}}}`;
    const start = el?.selectionStart ?? form.body.length; const end = el?.selectionEnd ?? start;
    const body = form.body.slice(0, start) + tag + form.body.slice(end);
    setForm({ ...form, body });
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(start + tag.length, start + tag.length); });
  };

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const payload = { ...form, is_active: !!Number(form.is_active) };
      if (initial?.id) await api.put(`/admin/whatsapp/templates/${initial.id}`, payload);
      else await api.post('/admin/whatsapp/templates', payload);
      toast.success('Template saved.'); onSaved(); onClose();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={initial?.id ? 'Edit WhatsApp template' : 'New WhatsApp template'} size="max-w-3xl">
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Template name" required><input className="input" value={form.name} onChange={set('name')} required maxLength={120} /></Field>
          <Field label="Used for">
            <select className="input" value={form.purpose} onChange={set('purpose')}>{PURPOSES.map((p) => <option key={p} value={p}>{PURPOSE_LABELS[p]}</option>)}</select>
          </Field>
        </div>
        <div>
          <span className="label">Click to insert a blank</span>
          <div className="flex flex-wrap gap-1.5">
            {PLACEHOLDERS.map(([k, d]) => (
              <button type="button" key={k} title={d} onClick={() => insert(k)} className="rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 font-mono text-[11px] font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-100">{`{{${k}}}`}</button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Message" required>
            <textarea ref={box} className="input min-h-64 font-mono text-[13px] leading-relaxed" value={form.body} onChange={set('body')} required maxLength={4000} />
            <span className="mt-1 block text-xs text-slate-400">*bold*  _italic_  ~strike~ · {form.body.length}/4000</span>
          </Field>
          <div>
            <span className="label">Preview (with sample details)</span>
            <div className="wa-chat min-h-64 rounded-xl p-3">
              <div className="ml-auto max-w-[92%] whitespace-pre-wrap break-words rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-[13px] leading-relaxed text-slate-800 shadow-sm">
                {fillTemplate(form.body, SAMPLE)}
                <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">12:00 pm <CheckCheck className="h-3.5 w-3.5 text-sky-500" /></span>
              </div>
            </div>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={!!Number(form.is_active)} onChange={set('is_active')} /> Active (shown when sending)</label>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save template</button></div>
      </form>
    </Modal>
  );
}

export default function WhatsAppTemplates() {
  const { data, loading, reload } = useFetch('/admin/whatsapp/templates', null, []);
  const [editing, setEditing] = useState(null);

  const remove = async (t) => {
    if (!confirm(`Delete the template "${t.name}"?`)) return;
    try { await api.delete(`/admin/whatsapp/templates/${t.id}`); toast.success('Template deleted.'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <PageHeader
        title="WhatsApp Templates"
        subtitle="Ready-made messages. Blanks like {{name}} are filled in automatically when you send."
        actions={<button className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New template</button>}
      />
      {loading ? <PageLoader /> : data.length ? (
        <div className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((t) => (
            <div key={t.id} className={`card card-hover flex flex-col p-5 ${t.is_active ? '' : 'opacity-60'}`}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{t.name}</p>
                  <span className={`badge mt-1 normal-case ${PURPOSE_COLORS[t.purpose] || PURPOSE_COLORS.general}`}>{PURPOSE_LABELS[t.purpose] || t.purpose}</span>
                  {!t.is_active && <span className="badge ml-1 bg-slate-200 text-slate-600">Off</span>}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600"><MessageSquareText className="h-5 w-5" /></span>
              </div>
              <div className="wa-chat flex-1 rounded-xl p-2.5">
                <p className="line-clamp-6 whitespace-pre-wrap rounded-lg rounded-tr-sm bg-[#d9fdd3] px-2.5 py-2 text-xs leading-relaxed text-slate-700 shadow-sm">{t.body}</p>
              </div>
              <div className="mt-4 flex justify-end gap-1">
                <button className="btn-outline btn-sm" onClick={() => setEditing(t)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                <button className="btn-ghost btn-sm text-red-600" onClick={() => remove(t)} title="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      ) : <Empty title="No templates yet" action={<button className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New template</button>} />}
      {editing && <TemplateForm initial={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={reload} />}
    </>
  );
}
