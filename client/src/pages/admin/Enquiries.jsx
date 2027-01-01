import { useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Phone, Paperclip, IndianRupee } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import WhatsAppSend from '../../components/WhatsAppSend';
import { PageHeader, PageLoader, Empty, Modal, Field, Spinner } from '../../components/ui';
import { DocumentList, UploadBox } from '../../components/Documents';
import Filters from '../../components/Filters';
import { ENQUIRY_STATUSES, fmtDateTime, fmtDate, humanize, statusClass, downloadCSV, inr } from '../../lib/utils';
import { HistoryButton } from '../../components/FollowUps';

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

/** Fee for the request (the customer can then pay online) and payments received. */
function PaymentBox({ enquiry, onChanged }) {
  const [amount, setAmount] = useState(enquiry.amount_due ?? '');
  const [busy, setBusy] = useState(false);
  const { data: payments, reload } = useFetch(`/admin/enquiries/${enquiry.id}/payments`, null, []);
  const paid = payments.filter((p) => p.status === 'paid');
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await api.patch(`/admin/enquiries/${enquiry.id}`, { amount_due: amount === '' ? null : amount }); toast.success(amount === '' ? 'Fee removed.' : 'Fee saved. The customer can now pay online.'); onChanged(); reload(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
      <h3 className="flex items-center gap-2 font-bold"><IndianRupee className="h-4 w-4 text-brand-600" /> Fee &amp; payment</h3>
      <form onSubmit={save} className="flex gap-2">
        <input className="input" type="number" min="1" step="0.01" placeholder="Total fee in ₹ (incl. taxes)" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Total fee" />
        <button className="btn-primary shrink-0" disabled={busy}>{busy && <Spinner />} Save</button>
      </form>
      {paid.length ? (
        <ul className="divide-y divide-slate-100 text-sm">
          {paid.map((p) => <li key={p.id} className="flex justify-between gap-3 py-2"><span><b>{inr(p.amount)}</b> · {fmtDate(p.paid_at)}</span><span className="text-xs text-slate-500">{p.receipt_no} · {p.gateway_payment_id}</span></li>)}
        </ul>
      ) : <p className="text-xs text-slate-500">No payment received yet.</p>}
    </div>
  );
}

/** Files shared between a customer and the team on one request, and its payment. */
function DocsModal({ enquiry, onClose, onChanged }) {
  const { data, loading, reload } = useFetch(`/admin/enquiries/${enquiry.id}/documents`, null, []);
  return (
    <Modal open onClose={onClose} title={`Request: ${enquiry.name}`}>
      <div className="space-y-4">
        <p className="text-sm text-slate-500">{enquiry.service} · Request #{enquiry.id}</p>
        <PaymentBox enquiry={enquiry} onChanged={onChanged} />
        <UploadBox url={`/admin/enquiries/${enquiry.id}/documents`} onDone={() => { reload(); onChanged(); }} label="Share a document with the customer" />
        {loading && !data.length ? <Spinner className="mx-auto text-brand-600" /> : <DocumentList docs={data} downloadBase="/admin/enquiry-documents" uploader="Uploaded by customer" />}
      </div>
    </Modal>
  );
}

export default function Enquiries() {
  const [filters, setFilters] = useState({ status: '', search: '' });
  const { data, loading, reload, setData } = useFetch('/admin/enquiries', filters, []);
  const [viewing, setViewing] = useState(null);
  const [docsOf, setDocsOf] = useState(null);

  const setStatus = async (e, status) => {
    setData(data.map((x) => (x.id === e.id ? { ...x, status } : x)));
    try {
      const { data: res } = await api.patch(`/admin/enquiries/${e.id}`, { status });
      if (/notified/.test(res.message)) toast.success(res.message);
    } catch (err) { toast.error(errMsg(err)); reload(); }
  };
  const remove = async (e) => {
    if (!confirm(`Delete enquiry from ${e.name}?${e.documents ? ` Its ${e.documents} document(s) will also be deleted.` : ''}`)) return;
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
              <td className="max-w-xs"><button onClick={() => setViewing(e)} className="line-clamp-2 text-left text-slate-600 hover:text-brand-700">{e.message || <span className="text-slate-400">View / add notes</span>}</button>{e.admin_notes && <p className="mt-1 text-xs text-brand-600">📝 has notes</p>}
                {e.customer_id && <button onClick={() => setDocsOf(e)} className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"><Paperclip className="h-3.5 w-3.5" /> {e.documents ? `Documents (${e.documents})` : 'Documents'} · Payment</button>}
                {Number(e.paid) > 0 && <p className="mt-1 text-xs font-semibold text-emerald-600">Paid {inr(e.paid)}{e.amount_due != null && ` of ${inr(e.amount_due)}`}</p>}</td>
              <td className="capitalize">{e.source}</td>
              <td>
                <select value={e.status} onChange={(ev) => setStatus(e, ev.target.value)} className={`rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-semibold capitalize ${statusClass(e.status)}`} aria-label="Status">
                  {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
                </select>
              </td>
              <td className="whitespace-nowrap text-xs">{fmtDateTime(e.created_at)}</td>
              <td className="whitespace-nowrap text-right">
                <a href={`tel:${e.phone}`} className="btn-ghost btn-sm" title="Call"><Phone className="h-4 w-4" /></a>
                <HistoryButton type="enquiry" id={e.id} label={`${e.name}${e.service ? ` · ${e.service}` : ''}`} />
                <WhatsAppSend to={e.phone} name={e.name} partyType="enquiry" partyId={e.id} purpose="enquiry_followup" refNo={`Enquiry #${e.id}`} vars={{ service: e.service || 'our services' }} />
                <button onClick={() => remove(e)} className="btn-ghost btn-sm text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No enquiries found" />}
      {viewing && <NotesModal enquiry={viewing} onClose={() => setViewing(null)} onSaved={reload} />}
      {docsOf && <DocsModal enquiry={docsOf} onClose={() => setDocsOf(null)} onChanged={reload} />}
    </>
  );
}
