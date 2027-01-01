import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageLoader, StatusBadge, Field, Spinner } from '../../components/ui';
import { DocumentList, UploadBox } from '../../components/Documents';
import OrderTimeline from '../../components/OrderTimeline';
import WhatsAppSend from '../../components/WhatsAppSend';
import { WL_STATUSES, fmtDateTime, humanize } from '../../lib/utils';
import { RecordHistory } from '../../components/FollowUps';

export default function RequestDetail() {
  const { id } = useParams();
  const { data: r, loading, reload } = useFetch(`/admin/requests/${id}`);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (r) setForm({ status: r.status, priority: r.priority, quoted_price: r.quoted_price || '', admin_notes: r.admin_notes || '' }); }, [r]);
  if ((loading && !r) || !form) return <PageLoader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await api.patch(`/admin/requests/${id}`, form); toast.success('Order updated. Partner has been notified of status changes.'); reload(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const info = (label, value) => <div><dt className="text-xs text-slate-500">{label}</dt><dd className="text-sm font-medium text-slate-900">{value || '—'}</dd></div>;

  return (
    <>
      <Link to="/admin/requests" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> All orders</Link>
      <div className="mb-6 flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">{r.order_no}</h1><StatusBadge status={r.status} />{r.priority === 'urgent' && <StatusBadge status="urgent" />}
        <WhatsAppSend className="btn ml-auto bg-[#25D366] text-white shadow-lg shadow-green-500/25 hover:bg-[#1ebe5a]" label="WhatsApp partner"
          to={r.partner_phone} name={r.partner_name} partyType="wl_order" partyId={r.id} refNo={r.order_no}
          purpose={r.status === 'documents_pending' ? 'documents_pending' : 'order_update'}
          vars={{ order_no: r.order_no, customer: r.client_name || 'your client', service: r.service, status: humanize(r.status) }} /></div>
      <div className="card mb-6 p-6"><OrderTimeline status={r.status} /></div>

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 font-bold">Service: {r.service}</h2>
            <dl className="grid gap-4 sm:grid-cols-3">
              {info('Partner', r.partner_name)}{info('Partner firm', r.partner_company)}{info('Partner phone', r.partner_phone)}
              {info('Client', r.client_name)}{info('Client business', r.business_name)}{info('Client PAN', r.client_pan)}
              {info('Client phone', r.client_phone)}{info('Client email', r.client_email)}{info('Placed on', fmtDateTime(r.created_at))}
            </dl>
            {r.details && <div className="mt-5 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm">{r.details}</div>}
          </div>
          <form onSubmit={save} className="card grid gap-4 p-6 sm:grid-cols-3">
            <h2 className="font-bold sm:col-span-3">Update order</h2>
            <Field label="Status"><select className="input" value={form.status} onChange={set('status')}>{WL_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</select></Field>
            <Field label="Priority"><select className="input" value={form.priority} onChange={set('priority')}><option value="normal">Normal</option><option value="urgent">Urgent</option></select></Field>
            <Field label="Partner price (₹)"><input className="input" type="number" min="0" value={form.quoted_price} onChange={set('quoted_price')} /></Field>
            <Field label="Note to partner (visible to partner)" className="sm:col-span-3"><textarea className="input min-h-24" value={form.admin_notes} onChange={set('admin_notes')} placeholder="e.g. Please upload the NOC from the property owner." /></Field>
            <div className="sm:col-span-3"><button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save & notify partner</button></div>
          </form>
        </div>
        <div className="card h-fit space-y-4 p-6">
          <h2 className="font-bold">Documents</h2>
          <UploadBox url={`/admin/requests/${r.id}/documents`} onDone={reload} label="Upload deliverables (certificates, acknowledgements)" />
          <DocumentList docs={r.documents} downloadBase="/admin/documents" />
        </div>
      </div>
      <div className="card mt-6 p-6"><RecordHistory type="request" id={r.id} label={`${r.order_no} · ${r.service}`} /></div>
    </>
  );
}
