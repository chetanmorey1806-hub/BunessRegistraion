import { useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Phone, MessageCircle } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { whatsappLink } from '../../context/SiteContext';
import { PageHeader, PageLoader, Empty, Modal, Field, Spinner } from '../../components/ui';
import Filters from '../../components/Filters';
import { ENQUIRY_STATUSES, fmtDateTime, humanize, statusClass, downloadCSV } from '../../lib/utils';

function NotesModal({ enquiry, onClose, onSaved }) {
  const [notes, setNotes] = useState(enquiry.admin_notes || '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { await api.patch(`/admin/enquiries/${enquiry.id}`, { admin_notes: notes }); toast.success('Notes saved.'); onSaved(); onClose(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open onClose={onClose} title={`Enquiry from ${enquiry.name}`}>
      <div className="space-y-4 text-sm">
        <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-slate-600">{enquiry.message || 'No message.'}</p>
        <Field label="Follow-up notes"><textarea className="input min-h-28" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        <div className="flex justify-end"><button className="btn-primary" onClick={save} disabled={busy}>{busy && <Spinner />} Save notes</button></div>
      </div>
    </Modal>
  );
}

export default function Enquiries() {
  const [filters, setFilters] = useState({ status: '', search: '' });
  const { data, loading, reload, setData } = useFetch('/admin/enquiries', filters, []);
  const [viewing, setViewing] = useState(null);

  const setStatus = async (e, status) => {
    setData(data.map((x) => (x.id === e.id ? { ...x, status } : x)));
    try { await api.patch(`/admin/enquiries/${e.id}`, { status }); } catch (err) { toast.error(errMsg(err)); reload(); }
  };
  const remove = async (e) => {
    if (!confirm(`Delete enquiry from ${e.name}?`)) return;
    try { await api.delete(`/admin/enquiries/${e.id}`); toast.success('Deleted.'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };
  const exportCsv = () => downloadCSV('enquiries.csv', data, [
    { label: 'Name', key: 'name' }, { label: 'Phone', key: 'phone' }, { label: 'Email', key: 'email' }, { label: 'Service', key: 'service' },
    { label: 'Message', key: 'message' }, { label: 'Source', key: 'source' }, { label: 'Status', key: 'status' }, { label: 'Notes', key: 'admin_notes' }, { label: 'Date', key: 'created_at' },
  ]);

  return (
    <>
      <PageHeader title="Website Enquiries" subtitle="Leads from the contact form, service pages and callback requests." />
      <Filters
        onSearch={(search) => setFilters((f) => ({ ...f, search }))}
        selects={[{ label: 'Status', value: filters.status, options: ENQUIRY_STATUSES, onChange: (status) => setFilters({ ...filters, status }) }]}
        right={data.length > 0 && <button onClick={exportCsv} className="btn-outline">Export CSV</button>}
      />
      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Name</th><th>Service</th><th>Message</th><th>Source</th><th>Status</th><th>Received</th><th /></tr></thead>
          <tbody>{data.map((e) => (
            <tr key={e.id}>
              <td><p className="font-medium text-slate-900">{e.name}</p><p className="text-xs text-slate-500">{e.phone}</p><p className="text-xs text-slate-400">{e.email}</p></td>
              <td>{e.service || '—'}</td>
              <td className="max-w-xs"><button onClick={() => setViewing(e)} className="line-clamp-2 text-left text-slate-600 hover:text-brand-700">{e.message || <span className="text-slate-400">View / add notes</span>}</button>{e.admin_notes && <p className="mt-1 text-xs text-brand-600">📝 has notes</p>}</td>
              <td className="capitalize">{e.source}</td>
              <td>
                <select value={e.status} onChange={(ev) => setStatus(e, ev.target.value)} className={`rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-semibold capitalize ${statusClass(e.status)}`} aria-label="Status">
                  {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
                </select>
              </td>
              <td className="whitespace-nowrap text-xs">{fmtDateTime(e.created_at)}</td>
              <td className="whitespace-nowrap text-right">
                <a href={`tel:${e.phone}`} className="btn-ghost btn-sm" title="Call"><Phone className="h-4 w-4" /></a>
                <a href={whatsappLink(e.phone, `Hi ${e.name}, this is RegisterNow regarding your enquiry${e.service ? ` for ${e.service}` : ''}.`)} target="_blank" rel="noreferrer" className="btn-ghost btn-sm text-green-600" title="WhatsApp"><MessageCircle className="h-4 w-4" /></a>
                <button onClick={() => remove(e)} className="btn-ghost btn-sm text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No enquiries found" />}
      {viewing && <NotesModal enquiry={viewing} onClose={() => setViewing(null)} onSaved={reload} />}
    </>
  );
}
